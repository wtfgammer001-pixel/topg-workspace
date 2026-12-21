/// <reference types="@workadventure/iframe-api-typings" />

import { bootstrapExtra } from "@workadventure/scripting-api-extra";
import { CODE_HASH } from "./gate-hash";

console.info('Script started successfully');

let currentPopup: any = undefined;

// ประตูโค้ดเชิญ: ล็อกการเดินและบังจอจนกว่าจะใส่โค้ดถูก (จำไว้ในเครื่องนั้นครั้งต่อไปไม่ต้องใส่)
// สวิตช์เตะทุกคน: สคริปต์เช็กโค้ดล่าสุดบนเว็บทุก 30 วิ ถ้าเปลี่ยนโค้ด (node set-code.mjs แล้ว push)
// ทุกคนที่อยู่ข้างในจะถูกย้ายไปมุมเงียบและล็อกจอกลับไปหน้าใส่โค้ดเอง
const GATE_CHECK_MS = 30000;
const QUIET_SPOT = { x: 752, y: 592 }; // กลางโซนเงียบ (silentZone) ของ office.tmj: ไม่มีวงคุย ไม่มีห้องคุย
let gateBusy = false;

// อ่านค่าแฮชโค้ดล่าสุดจาก gate.html บนเว็บ (null = อ่านไม่ได้ รอบนี้ข้ามไป ไม่ล็อกใครเพราะเน็ตสะดุด)
async function latestHash(): Promise<string | null> {
    try {
        const res = await fetch(new URL("gate.html?t=" + Date.now(), WA.room.mapURL).href, { cache: "no-store" });
        if (!res.ok) return null;
        const m = (await res.text()).match(/const CODE_HASH = "([0-9a-f]{64})"/);
        return m ? m[1] : null;
    } catch (e) {
        return null;
    }
}

async function inviteGate(firstRun = false) {
    if (gateBusy) return;
    gateBusy = true;
    try {
        const hash = (await latestHash()) ?? (firstRun ? CODE_HASH : null);
        if (hash === null || WA.player.state.topgGate === hash) return;
        const tag = "h=" + hash.slice(0, 12);
        let shown = false;
        for (const site of await WA.ui.website.getAll()) {
            if (!site.url.includes("gate.html")) continue;
            if (site.url.includes(tag)) shown = true;
            else await site.close(); // หน้าใส่โค้ดรุ่นเก่า ปิดทิ้งแล้วเปิดรุ่นใหม่
        }
        if (shown) return;
        if (!WA.room.mapURL.includes("office.tmj")) {
            WA.nav.goToRoom("office.tmj"); // อยู่แผนที่อื่น ส่งกลับออฟฟิศหลักให้ประตูที่นั่นจัดการ
            return;
        }
        // ย้ายไปมุมเงียบก่อน จะได้หลุดจากห้องคุยและวงคุยระหว่างที่จอล็อกอยู่
        await WA.player.teleport(QUIET_SPOT.x, QUIET_SPOT.y).catch(e => console.error(e));
        await WA.ui.website.open({
            url: new URL("gate.html?" + tag + "&t=" + Date.now(), WA.room.mapURL).href,
            position: { vertical: "middle", horizontal: "middle" },
            size: { width: "100vw", height: "100vh" },
            allowApi: true,
            visible: true,
        });
    } finally {
        gateBusy = false;
    }
}

// Waiting for the API to be ready
WA.onInit().then(() => {
    console.info('Scripting API ready');
    inviteGate(true).catch(e => console.error(e));
    setInterval(() => inviteGate().catch(e => console.error(e)), GATE_CHECK_MS);
    // ใส่โค้ดผ่านแล้วเช็กซ้ำทันที กันคนใส่โค้ดเก่าบนหน้าใส่โค้ดที่เปิดค้างไว้
    WA.player.state.onVariableChange("topgGate").subscribe(() => inviteGate().catch(e => console.error(e)));
    console.info('Player tags: ',WA.player.tags)

    WA.room.area.onEnter('clock').subscribe(() => {
        const today = new Date();
        const time = today.getHours() + ":" + today.getMinutes();
        currentPopup = WA.ui.openPopup("clockPopup", "It's " + time, []);
    })

    WA.room.area.onLeave('clock').subscribe(closePopup)

    // The line below bootstraps the Scripting API Extra library that adds a number of advanced properties/features to WorkAdventure
    bootstrapExtra().then(() => {
        console.info('Scripting API Extra ready');
    }).catch(e => console.error(e));

}).catch(e => console.error(e));

function closePopup(){
    if (currentPopup !== undefined) {
        currentPopup.close();
        currentPopup = undefined;
    }
}

export {};
