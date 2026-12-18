// ตั้งโค้ดเชิญใหม่:  node set-code.mjs "TOPG-2027"
// เก็บแค่ค่าแฮช SHA-256 ลง gate.html และ src/gate-hash.ts (ไม่มีโค้ดจริงอยู่ในไฟล์)
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const code = (process.argv[2] || "").trim().toUpperCase();
if (!code) {
  console.error('ใส่โค้ดด้วย เช่น  node set-code.mjs "TOPG-2027"');
  process.exit(1);
}
const hash = createHash("sha256").update(code, "utf8").digest("hex");

const gate = readFileSync("gate.html", "utf8").replace(/const CODE_HASH = "[^"]*";/, `const CODE_HASH = "${hash}";`);
writeFileSync("gate.html", gate);
writeFileSync("src/gate-hash.ts", `// สร้างโดย set-code.mjs อย่าแก้มือ\nexport const CODE_HASH = "${hash}";\n`);
console.log(`ตั้งโค้ดเชิญเป็น ${code} แล้ว (คนที่เคยปลดล็อกด้วยโค้ดเก่าจะต้องใส่ใหม่)`);
