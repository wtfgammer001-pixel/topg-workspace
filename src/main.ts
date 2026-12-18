/// <reference types="@workadventure/iframe-api-typings" />

import { bootstrapExtra } from "@workadventure/scripting-api-extra";
import { CODE_HASH } from "./gate-hash";

console.info('Script started successfully');

let currentPopup: any = undefined;

// ประตูโค้ดเชิญ: ล็อกการเดินและบังจอจนกว่าจะใส่โค้ดถูก (จำไว้ในเครื่องนั้นครั้งต่อไปไม่ต้องใส่)
async function inviteGate() {
    if (WA.player.state.topgGate === CODE_HASH) return;
    WA.controls.disablePlayerControls();
    await WA.ui.website.open({
        url: new URL("gate.html?t=" + Date.now(), WA.room.mapURL).href,
        position: { vertical: "middle", horizontal: "middle" },
        size: { width: "100vw", height: "100vh" },
        allowApi: true,
        visible: true,
    });
}

// Waiting for the API to be ready
WA.onInit().then(() => {
    console.info('Scripting API ready');
    inviteGate().catch(e => console.error(e));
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
