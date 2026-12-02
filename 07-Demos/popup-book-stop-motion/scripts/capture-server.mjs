// 接收页面逐帧 JPEG 并落盘，供 ffmpeg 合成（AI署名: Claude | 2026-12-02）
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(process.argv[2] || "./frames");
const port = Number(process.argv[3] || 8731);
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

let count = 0;
let total = 0;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST,OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, CORS);
    return res.end();
  }

  if (req.method !== "POST") {
    res.writeHead(200, CORS);
    return res.end("capture server up, frames=" + count);
  }

  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const buf = Buffer.concat(chunks);

    if (req.url.includes("/done")) {
      total = count;
      fs.writeFileSync(path.join(outDir, "done.txt"), String(count));
      res.writeHead(200, CORS);
      res.end("ok");
      console.log("done, frames =", count);
      setTimeout(() => process.exit(0), 150);
      return;
    }

    const m = req.url.match(/[?&]i=(\d+)/);
    const idx = m ? Number(m[1]) : count;
    const b64 = buf.toString("utf8").replace(/^data:image\/[a-z]+;base64,/, "");
    fs.writeFileSync(path.join(outDir, String(idx).padStart(4, "0") + ".jpg"), Buffer.from(b64, "base64"));
    count++;
    if (count % 50 === 0) console.log("frames", count);
    res.writeHead(200, CORS);
    res.end("ok");
  });
});

server.listen(port, "127.0.0.1", () => console.log("capture server on 127.0.0.1:" + port + " ->", outDir));
