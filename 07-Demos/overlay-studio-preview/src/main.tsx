import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { EFFECT_GROUPS } from "../../../08-Third-Party/OverlayStudioFree/effects/registry";
import type { EffectDef } from "../../../08-Third-Party/OverlayStudioFree/effects/types";
import "../../../08-Third-Party/OverlayStudioFree/effects/hud/hud.css";
import "../../../08-Third-Party/OverlayStudioFree/effects/hud/narrative/index.css";
import "./style.css";

const all = EFFECT_GROUPS.flatMap(group => group.effects.map(effect => ({ group: group.title, effect })));
function App() {
  const [query, setQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("全部");
  const filtered = useMemo(() => all.filter(({group,effect}) => (selectedGroup === "全部" || group === selectedGroup) && `${effect.name} ${effect.description} ${group}`.toLowerCase().includes(query.toLowerCase())), [query, selectedGroup]);
  return <main><header><div><small>OVERLAY STUDIO · LOCAL PREVIEW</small><h1>动效卡片库</h1><p>逐张预览 · 参数可调 · 来源与授权见第三方资源登记</p></div><input aria-label="搜索动效卡" placeholder="搜索卡片…" value={query} onChange={e=>setQuery(e.target.value)}/></header>
    <nav>{["全部",...EFFECT_GROUPS.map(g=>g.title)].map(g=><button className={selectedGroup===g?"active":""} key={g} onClick={()=>setSelectedGroup(g)}>{g}</button>)}</nav>
    <section className="grid">{filtered.map(({group,effect})=><Card key={effect.id} group={group} effect={effect}/>)}</section>
    <footer>显示 {filtered.length} / {all.length} 张 · Overlay Studio Free 第三方源码 · 本地预览</footer>
  </main>
}
function Card({group,effect}:{group:string,effect:EffectDef<any>}) {
  const Component=effect.Component;
  const [params,setParams]=useState<Record<string,unknown>>(effect.defaults as Record<string,unknown>);
  const [playing,setPlaying]=useState(true);
  const [token,setToken]=useState(0);
  const update=(key:string,value:unknown)=>{setParams(p=>({...p,[key]:value}));setToken(t=>t+1);};
  return <article className="card"><div className="cardtop"><div><small>{group}</small><h2>{effect.name}</h2><p>{effect.description}</p></div><div className="actions"><button onClick={()=>setPlaying(p=>!p)}>{playing?"暂停":"播放"}</button><button onClick={()=>setToken(t=>t+1)}>重播</button></div></div>
    <div className="preview-stage"><div className="stage" data-card-theme={params.theme??"dark"} data-outro="false"><Component params={{...params,__t:playing?undefined:0}} playToken={token}/></div></div>
    <details><summary>调整参数</summary><div className="controls">{effect.controls.map(c=><label key={c.key}><span>{c.label}</span>{c.type==="select"?<select value={String(params[c.key]??"")} onChange={e=>update(c.key,e.target.value)}>{c.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:c.type==="range"?<input type="range" min={c.min} max={c.max} step={c.step} value={Number(params[c.key]??c.min)} onChange={e=>update(c.key,Number(e.target.value))}/>:c.type==="toggle"?<input type="checkbox" checked={Boolean(params[c.key])} onChange={e=>update(c.key,e.target.checked)}/>:<input value={String(params[c.key]??"")} onChange={e=>update(c.key,e.target.value)}/>}</label>)}</div></details>
  </article>
}

createRoot(document.getElementById("root")!).render(<App/>);
