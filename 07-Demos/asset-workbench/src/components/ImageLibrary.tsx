// AI署名: 豆包 | 2026-12-02 | 素材库：本地目录扫描、导入、元数据编辑与失效检测
// AI署名: WorkBuddy | 2026-12-04 | 素材编辑加入状态字段，移除授权状态展示
import React, { useEffect, useMemo, useState } from "react";
import { assetFileUrl, store, type StorageMode } from "../lib/store";
import { entryFromCandidate, formatBytes, technicalSummary, type ScanCandidate } from "../lib/images";
import { STATUS_LABEL, type AssetManifest, type AssetStatus } from "../lib/types";

interface Props {
  entries: AssetManifest[];
  storageMode: StorageMode;
  onEntriesChange: (entries: AssetManifest[]) => void;
  onToast: (message: string) => void;
}

const FOLDER_IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".avif", ".bmp"]);

function safeFolderCategory(name: string) {
  return name.replace(/[^a-zA-Z0-9._\u4e00-\u9fa5-]/g, "") || "imported";
}

export function ImageLibrary({ entries, storageMode, onEntriesChange, onToast }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  // 缩略图与源文件是正式素材的副本，默认不混在正式素材里
  const [hideDerived, setHideDerived] = useState(true);
  const [missing, setMissing] = useState<Set<string>>(new Set());
  const [scanOpen, setScanOpen] = useState(false);
  const [candidates, setCandidates] = useState<ScanCandidate[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [chosenFile, setChosenFile] = useState<File | null>(null);
  const [chosenFolder, setChosenFolder] = useState<{ root: string; files: File[] } | null>(null);
  const [progress, setProgress] = useState("");
  const [sourcePath, setSourcePath] = useState("");
  const [importCategory, setImportCategory] = useState("generated");
  const [forceOverwrite, setForceOverwrite] = useState(false);
  const [editing, setEditing] = useState<AssetManifest | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    category: "",
    tags: "",
    description: "",
    source: "",
    version: "",
    status: "draft" as AssetStatus,
    generator: "",
    prompt: "",
    notes: "",
  });

  useEffect(() => {
    let cancelled = false;
    store
      .checkMissing()
      .then((ids) => {
        if (!cancelled) setMissing(new Set(ids));
      })
      .catch(() => {
        /* 浏览器模式没有文件系统，缺失检测不可用 */
      });
    return () => {
      cancelled = true;
    };
  }, [entries.length, storageMode]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const entry of entries) set.add(entry.category || entry.group || "未分类");
    return Array.from(set);
  }, [entries]);

  const CATEGORY_ORDER = ["参考图", "背景", "人物", "道具", "UI 元素", "版式", "生成素材", "试单", "缩略图", "源文件"];

  const filtered = entries
    .filter((entry) => {
      if (hideDerived && entry.derived) return false;
      if (category !== "all" && (entry.category || entry.group) !== category) return false;
      if (!query.trim()) return true;
      const visual = entry.visual;
      const haystack = [
        entry.name,
        entry.description,
        (entry.tags || []).join(" "),
        (visual?.keywords || []).join(" "),
        visual?.usage || "",
        visual?.textInImage || "",
        entry.relPath || "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query.trim().toLowerCase());
    })
    .sort((a, b) => {
      const ai = CATEGORY_ORDER.indexOf(a.category || "");
      const bi = CATEGORY_ORDER.indexOf(b.category || "");
      const rank = (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
      if (rank !== 0) return rank;
      return String(a.name).localeCompare(String(b.name), "zh");
    });

  const existingIds = useMemo(() => new Set(entries.map((entry) => entry.id)), [entries]);
  const existingPaths = useMemo(() => new Map(entries.map((entry) => [entry.relPath, entry])), [entries]);
  const existingHashes = useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of entries) {
      if (entry.technical?.hash) map.set(entry.technical.hash, entry.name);
    }
    return map;
  }, [entries]);

  const openScan = async () => {
    setScanOpen(true);
    setBusy(true);
    setSelected(new Set());
    try {
      const list = (await store.scanLibrary()) as unknown as ScanCandidate[];
      setCandidates(list);
      setSelected(new Set(list.filter((item) => !existingPaths.has(item.relPath)).map((item) => item.relPath)));
    } catch (error) {
      onToast(String((error as Error).message));
      setCandidates([]);
    } finally {
      setBusy(false);
    }
  };

  const registerCandidates = async (list: ScanCandidate[]) => {
    let next = [...entries];
    const ids = new Set(existingIds);
    let failed = 0;
    for (const candidate of list) {
      const entry = entryFromCandidate(candidate, ids, { category: candidate.relPath.split("/")[0] });
      try {
        next = await store.saveImage(entry);
      } catch (error) {
        failed += 1;
        onToast(`登记 ${candidate.relPath} 失败：${String((error as Error).message)}`);
      }
    }
    onEntriesChange(next);
    return failed;
  };

  const confirmScan = async () => {
    const chosen = candidates.filter((candidate) => selected.has(candidate.relPath));
    if (!chosen.length) return;
    setBusy(true);
    const failed = await registerCandidates(chosen);
    setBusy(false);
    setScanOpen(false);
    onToast(failed ? `登记完成：成功 ${chosen.length - failed} 个，失败 ${failed} 个` : `已登记 ${chosen.length} 个素材`);
  };

  const resetImport = () => {
    setChosenFile(null);
    setChosenFolder(null);
    setSourcePath("");
    setForceOverwrite(false);
    setProgress("");
  };

  const pickFolder = (fileList: FileList | null) => {
    const all = Array.from(fileList || []);
    const images = all.filter((file) => {
      const dot = file.name.lastIndexOf(".");
      return dot >= 0 && FOLDER_IMAGE_EXT.has(file.name.slice(dot).toLowerCase());
    });
    if (!images.length) {
      onToast("这个文件夹里没有可导入的图片（支持 PNG、JPG、WebP、GIF、SVG、AVIF、BMP）");
      return;
    }
    const firstPath = images[0].webkitRelativePath || images[0].name;
    const root = firstPath.split("/")[0] || "imported";
    setChosenFolder({ root, files: images });
    setChosenFile(null);
    setSourcePath("");
    setImportCategory(safeFolderCategory(root));
  };

  const doFolderImport = async (folder: { root: string; files: File[] }) => {
    setBusy(true);
    let next = [...entries];
    const ids = new Set(existingIds);
    let ok = 0;
    let skipped = 0;
    let failed = 0;
    let firstError = "";
    const category = importCategory.trim() || safeFolderCategory(folder.root);
    try {
      for (let index = 0; index < folder.files.length; index += 1) {
        const file = folder.files[index];
        setProgress(`正在复制 ${index + 1} / ${folder.files.length}`);
        const parts = (file.webkitRelativePath || `${folder.root}/${file.name}`).split("/");
        const relativeDir = parts.length > 2 ? parts.slice(1, -1).join("/") : "";
        try {
          const result = await store.uploadImage(file, { category, force: forceOverwrite, relativeDir });
          const candidate = result.entry as unknown as ScanCandidate;
          const fresh = entryFromCandidate(candidate, ids, { category });
          const prior = next.find((entry) => entry.relPath === fresh.relPath);
          const entry = prior
            ? {
                ...prior,
                relPath: fresh.relPath,
                type: fresh.type,
                preview: fresh.preview,
                technical: fresh.technical,
                source: { ...prior.source, path: fresh.relPath },
              }
            : fresh;
          next = await store.saveImage(entry);
          ids.add(entry.id);
          ok += 1;
        } catch (error) {
          const payload = (error as Error & { payload?: { conflict?: boolean } }).payload;
          if (payload?.conflict) {
            skipped += 1;
          } else {
            failed += 1;
            if (!firstError) firstError = String((error as Error).message);
          }
        }
      }
    } finally {
      setBusy(false);
      setProgress("");
    }
    if (ok) {
      onEntriesChange(next);
      setImportOpen(false);
      resetImport();
    }
    const parts = [`成功 ${ok} 张`, skipped ? `跳过 ${skipped} 张同名` : "", failed ? `失败 ${failed} 张` : ""].filter(Boolean);
    onToast(`文件夹「${folder.root}」导入完成：${parts.join("，")}${failed && firstError ? `（${firstError}）` : ""}`);
  };

  const doImport = async () => {
    if (chosenFolder) {
      await doFolderImport(chosenFolder);
      return;
    }
    if (!chosenFile && !sourcePath.trim()) {
      onToast("请先选择一个文件或文件夹，或填写要导入文件的绝对路径");
      return;
    }
    setBusy(true);
    try {
      const category = importCategory.trim() || "generated";
      const result = chosenFile
        ? await store.uploadImage(chosenFile, { category, force: forceOverwrite })
        : await store.importFile({
            sourcePath: sourcePath.trim(),
            category,
            force: forceOverwrite,
          });
      const entry = entryFromCandidate(
        result.entry as unknown as ScanCandidate,
        existingIds,
        { category },
      );
      const next = await store.saveImage(entry);
      onEntriesChange(next);
      onToast(result.copied ? `已复制到 08-Assets/personal/${category}` : "文件已在库内，仅登记索引");
      setImportOpen(false);
      resetImport();
    } catch (error) {
      const payload = (error as Error & { payload?: { conflict?: boolean; target?: string } }).payload;
      if (payload?.conflict) {
        onToast(`同名文件已存在：${payload.target}。改名或勾选「覆盖同名文件」后重试。`);
      } else {
        onToast(String((error as Error).message));
      }
    } finally {
      setBusy(false);
    }
  };

  const openEdit = (entry: AssetManifest) => {
    setEditing(entry);
    setEditForm({
      name: entry.name,
      category: entry.category || entry.group || "",
      tags: (entry.tags || []).join("，"),
      description: entry.description || "",
      source: entry.source?.project || entry.source?.path || "",
      version: entry.source?.version || "",
      status: entry.status,
      generator: entry.generator || "",
      prompt: entry.prompt || "",
      notes: entry.notes || "",
    });
  };

  const saveEdit = async () => {
    if (!editing) return;
    if (!editForm.name.trim()) {
      onToast("显示名称不能为空");
      return;
    }
    const payload: AssetManifest = {
      ...editing,
      status: editForm.status,
      name: editForm.name.trim(),
      category: editForm.category.trim(),
      group: editForm.category.trim() || editing.group,
      description: editForm.description.trim(),
      tags: editForm.tags
        .split(/[，,、]/)
        .map((tag) => tag.trim())
        .filter(Boolean),
      source: {
        path: editing.relPath,
        project: editForm.source.trim() || undefined,
        version: editForm.version.trim() || undefined,
      },
      generator: editForm.generator.trim() || undefined,
      prompt: editForm.prompt.trim() || undefined,
      notes: editForm.notes.trim() || undefined,
    };
    try {
      const next = await store.saveImage(payload);
      onEntriesChange(next);
      onToast("元数据已保存");
      setEditing(null);
    } catch (error) {
      onToast(`保存失败：${String((error as Error).message)}`);
    }
  };

  const removeFromIndex = async (entry: AssetManifest) => {
    if (!window.confirm(`从索引移除「${entry.name}」？磁盘文件不会被删除。`)) return;
    try {
      const next = await store.removeImage(entry.id);
      onEntriesChange(next);
      onToast("已从索引移除，原文件保留");
    } catch (error) {
      onToast(String((error as Error).message));
    }
  };

  return (
    <section className="aw-library">
      <header className="aw-library-head">
        <div>
          <span className="aw-eyebrow">素材库 · 本地文件索引</span>
          <h1>个人与生成素材</h1>
          <p className="aw-muted">
            显示 {filtered.length} / 共 {entries.length} 个素材 · 图片以相对路径引用，二进制保存在 <code>08-Assets/personal/</code>
            {storageMode !== "file" ? " · 当前为浏览器存储，目录扫描需 npm run dev" : ""}
          </p>
          <p className="aw-hint">
            每张图都带一句画面说明与关键词（见 <code>docs/素材库清单.md</code>），AI 直接读文字就能认图。缩略图与源文件默认折叠。
          </p>
        </div>
        <div className="aw-library-actions">
          <button type="button" className="aw-btn aw-btn-ghost" onClick={openScan}>
            扫描素材目录
          </button>
          <button type="button" className="aw-btn aw-btn-primary" onClick={() => { resetImport(); setImportOpen(true); }}>
            导入文件
          </button>
        </div>
      </header>

      <div className="aw-library-filters">
        <input
          className="aw-search"
          placeholder="搜索名称、标签或路径"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="搜索素材"
        />
        <div className="aw-chip-row">
          <button type="button" className={`aw-filter-chip${category === "all" ? " is-active" : ""}`} onClick={() => setCategory("all")}>
            全部
          </button>
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={`aw-filter-chip${category === item ? " is-active" : ""}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
          <button
            type="button"
            className={`aw-filter-chip${hideDerived ? " is-active" : ""}`}
            onClick={() => setHideDerived((value) => !value)}
            title="缩略图与源文件是正式素材的副本，默认折叠"
          >
            {hideDerived ? "只看正式素材" : "含缩略图/源文件"}
          </button>
        </div>
      </div>

      {filtered.length ? (
        <div className="aw-library-grid">
          {filtered.map((entry) => {
             const isMissing = missing.has(entry.id) || entry.missing;
            return (
              <article key={entry.id} className={`aw-media-card${isMissing ? " is-missing" : ""}`}>
                <div className="aw-media-thumb">
                  {isMissing ? (
                    <div className="aw-preview-missing">
                      <strong>文件缺失</strong>
                      <code>{entry.relPath}</code>
                    </div>
                  ) : entry.type === "image" ? (
                    <img
                      src={assetFileUrl(entry.relPath || "")}
                      alt={entry.name}
                      loading="lazy"
                      onError={() => {
                        setMissing((current) => {
                          if (current.has(entry.id)) return current;
                          const next = new Set(current);
                          next.add(entry.id);
                          return next;
                        });
                      }}
                    />
                  ) : (
                    <div className="aw-preview-empty">
                      {entry.type === "video" ? "视频素材" : "音效素材"}
                      <code>{entry.relPath}</code>
                    </div>
                  )}
                </div>
                <div className="aw-media-body">
                  <div className="aw-card-title">
                    <h3>{entry.name}</h3>
                    <span className="aw-type">{entry.category || "未分类"}</span>
                  </div>
                  {entry.description ? <p className="aw-media-desc">{entry.description}</p> : null}
                  <p className="aw-media-tech">{technicalSummary(entry)}</p>
                  <p className="aw-media-path">{entry.relPath}</p>
                  <div className="aw-card-tags">
                    {(entry.tags || []).map((tag) => (
                      <span key={tag} className="aw-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="aw-media-foot">
                    <span className={`aw-chip aw-chip-status is-${entry.status}`}>
                      {STATUS_LABEL[entry.status] || entry.status}
                    </span>
                    {entry.derived ? <span className="aw-chip aw-chip-warn">{entry.derived.kind === "thumb" ? "缩略图" : "源文件"}</span> : null}
                    {entry.visual?.textInImage ? <span className="aw-chip">含文字</span> : null}
                    {entry.source?.version ? <span className="aw-media-path">{entry.source.version}</span> : null}
                    <div className="aw-card-actions">
                      <button type="button" className="aw-btn aw-btn-ghost" onClick={() => openEdit(entry)}>
                        编辑元数据
                      </button>
                      <button type="button" className="aw-link-btn" onClick={() => removeFromIndex(entry)}>
                        移出索引
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="aw-empty-state">
          <h2>还没有登记素材</h2>
          <p>把图片放进 <code>08-Assets/personal/</code> 后点「扫描素材目录」，或直接导入某个本地文件。</p>
        </div>
      )}

      {scanOpen ? (
        <div className="aw-modal-backdrop" role="presentation" onClick={() => setScanOpen(false)}>
          <div className="aw-modal aw-modal-wide" role="dialog" aria-modal="true" aria-label="扫描素材目录" onClick={(event) => event.stopPropagation()}>
            <h2>扫描 08-Assets/personal</h2>
            <p className="aw-muted">共发现 {candidates.length} 个媒体文件。已登记的会标灰，取消勾选可跳过。</p>
            {busy ? <p className="aw-hint">正在读取尺寸与哈希…</p> : null}
            <div className="aw-scan-list">
              {candidates.map((candidate) => {
                const registered = existingPaths.has(candidate.relPath);
                const duplicate = existingHashes.get(candidate.hash);
                return (
                  <label key={candidate.relPath} className={`aw-scan-row${registered ? " is-registered" : ""}`}>
                    <input
                      type="checkbox"
                      checked={selected.has(candidate.relPath)}
                      disabled={registered}
                      onChange={(event) => {
                        const next = new Set(selected);
                        if (event.target.checked) next.add(candidate.relPath);
                        else next.delete(candidate.relPath);
                        setSelected(next);
                      }}
                    />
                    <span className="aw-scan-name">{candidate.fileName}</span>
                    <span className="aw-scan-meta">
                      {candidate.width && candidate.height ? `${candidate.width}×${candidate.height}` : "尺寸未知"} · {formatBytes(candidate.bytes)}
                    </span>
                    {registered ? <span className="aw-chip">已登记</span> : null}
                    {!registered && duplicate ? <span className="aw-chip aw-chip-warn">与「{duplicate}」同 hash</span> : null}
                  </label>
                );
              })}
              {!candidates.length && !busy ? <p className="aw-muted">该目录下没有可登记的媒体文件。</p> : null}
            </div>
            <div className="aw-modal-actions">
              <button type="button" className="aw-btn aw-btn-ghost" onClick={() => setScanOpen(false)}>
                取消
              </button>
              <button type="button" className="aw-btn aw-btn-primary" onClick={confirmScan} disabled={busy || !selected.size}>
                登记选中（{selected.size}）
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {importOpen ? (
        <div className="aw-modal-backdrop" role="presentation" onClick={() => setImportOpen(false)}>
          <div className="aw-modal" role="dialog" aria-modal="true" aria-label="导入素材文件" onClick={(event) => event.stopPropagation()}>
            <h2>导入素材</h2>
            <p className="aw-muted">
              选中文件或文件夹后，会复制到 <code>08-Assets/personal/&lt;分类&gt;/</code> 并登记索引，不移动原文件。选择文件夹时只收图片，子目录结构会一并保留。
            </p>
            <div className="aw-file-pick-row">
              <label className="aw-btn aw-btn-primary aw-file-pick">
                选择文件
                <input
                  type="file"
                  accept="image/*,video/*,audio/*"
                  onChange={(event) => {
                    setChosenFile(event.target.files?.[0] || null);
                    setChosenFolder(null);
                    event.currentTarget.value = "";
                  }}
                />
              </label>
              <label className="aw-btn aw-btn-ghost aw-file-pick">
                选择文件夹
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  {...({ webkitdirectory: "true", directory: "true" } as unknown as React.InputHTMLAttributes<HTMLInputElement>)}
                  onChange={(event) => {
                    pickFolder(event.target.files);
                    event.currentTarget.value = "";
                  }}
                />
              </label>
              <span className="aw-file-pick-name">
                {chosenFolder
                  ? `${chosenFolder.root} · ${chosenFolder.files.length} 张图片`
                  : chosenFile
                    ? `${chosenFile.name} · ${formatBytes(chosenFile.size)}`
                    : "未选择文件或文件夹"}
              </span>
            </div>
            {progress ? <p className="aw-hint" role="status">{progress}</p> : null}
            <p className="aw-hint">下面的绝对路径是单个文件的高级用法，适合已经知道文件路径、或文件不在系统选择器可见范围的情况。</p>
            <label className="aw-field">
              <span className="aw-field-head">源文件绝对路径（可选）</span>
              <input
                className="aw-field-input"
                value={sourcePath}
                placeholder="D:\Pictures\cover.png"
                onChange={(event) => setSourcePath(event.target.value)}
              />
            </label>
            <label className="aw-field">
              <span className="aw-field-head">库内分类目录</span>
              <input className="aw-field-input" value={importCategory} onChange={(event) => setImportCategory(event.target.value)} />
            </label>
            <label className="aw-check">
              <input type="checkbox" checked={forceOverwrite} onChange={(event) => setForceOverwrite(event.target.checked)} />
              同名文件存在时覆盖（默认不覆盖）
            </label>
            <div className="aw-modal-actions">
              <button type="button" className="aw-btn aw-btn-ghost" onClick={() => { setImportOpen(false); resetImport(); }}>
                取消
              </button>
              <button type="button" className="aw-btn aw-btn-primary" onClick={doImport} disabled={busy}>
                {busy ? progress || "正在复制…" : "导入并登记"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {editing ? (
        <div className="aw-modal-backdrop" role="presentation" onClick={() => setEditing(null)}>
          <div className="aw-modal aw-modal-wide" role="dialog" aria-modal="true" aria-label="编辑素材元数据" onClick={(event) => event.stopPropagation()}>
            <h2>编辑元数据 · {editing.id}</h2>
            <div className="aw-edit-grid">
              <label className="aw-field">
                <span className="aw-field-head">显示名称</span>
                <input className="aw-field-input" value={editForm.name} onChange={(event) => setEditForm({ ...editForm, name: event.target.value })} />
              </label>
              <label className="aw-field">
                <span className="aw-field-head">分类</span>
                <input className="aw-field-input" value={editForm.category} onChange={(event) => setEditForm({ ...editForm, category: event.target.value })} />
              </label>
              <label className="aw-field">
                <span className="aw-field-head">标签（逗号分隔）</span>
                <input className="aw-field-input" value={editForm.tags} onChange={(event) => setEditForm({ ...editForm, tags: event.target.value })} />
              </label>
              <label className="aw-field">
                <span className="aw-field-head">来源</span>
                <input className="aw-field-input" value={editForm.source} onChange={(event) => setEditForm({ ...editForm, source: event.target.value })} />
              </label>
              <label className="aw-field">
                <span className="aw-field-head">来源版本</span>
                <input className="aw-field-input" value={editForm.version} onChange={(event) => setEditForm({ ...editForm, version: event.target.value })} />
              </label>
              <label className="aw-field">
                <span className="aw-field-head">状态</span>
                <select
                  className="aw-field-input"
                  value={editForm.status}
                  onChange={(event) => setEditForm({ ...editForm, status: event.target.value as AssetStatus })}
                >
                  <option value="draft">草稿</option>
                  <option value="internal">项目自有</option>
                  <option value="approved">已验收</option>
                </select>
              </label>
              <label className="aw-field">
                <span className="aw-field-head">生成工具 / 模型（可选）</span>
                <input className="aw-field-input" value={editForm.generator} onChange={(event) => setEditForm({ ...editForm, generator: event.target.value })} />
              </label>
              <label className="aw-field aw-field-span">
                <span className="aw-field-head">简述</span>
                <textarea
                  className="aw-field-input aw-field-textarea"
                  rows={2}
                  value={editForm.description}
                  onChange={(event) => setEditForm({ ...editForm, description: event.target.value })}
                />
              </label>
              <label className="aw-field aw-field-span">
                <span className="aw-field-head">生成提示词（可选，留空即不保存）</span>
                <textarea
                  className="aw-field-input aw-field-textarea"
                  rows={2}
                  value={editForm.prompt}
                  onChange={(event) => setEditForm({ ...editForm, prompt: event.target.value })}
                />
              </label>
              <label className="aw-field aw-field-span">
                <span className="aw-field-head">备注</span>
                <textarea
                  className="aw-field-input aw-field-textarea"
                  rows={2}
                  value={editForm.notes}
                  onChange={(event) => setEditForm({ ...editForm, notes: event.target.value })}
                />
              </label>
            </div>
            <p className="aw-hint">技术信息（路径、宽高、hash、大小）由文件读取，不在表单里手改；保存不会移动或改写原文件。</p>
            <div className="aw-modal-actions">
              <button type="button" className="aw-btn aw-btn-ghost" onClick={() => setEditing(null)}>
                取消
              </button>
              <button type="button" className="aw-btn aw-btn-primary" onClick={saveEdit}>
                保存元数据
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
