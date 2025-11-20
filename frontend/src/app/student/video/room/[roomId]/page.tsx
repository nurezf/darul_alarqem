"use client";

import * as React from "react";
import useUserStore  from "@/app/hooks/useUser"; // ← Correct import
import { v4 as uuid } from "uuid";
import { ZegoUIKitPrebuilt } from "@zegocloud/zego-uikit-prebuilt";

export default function RoomPage({
                                     params,
                                 }: {
    params: Promise<{ roomId: string }>;
}) {
    const { fullName } = useUserStore();

    // ⬅️ Unwrap params (Next.js 15+ requirement)
    const { roomId } = React.use(params);

    // Meeting initializer
    const myMeeting = async (element: HTMLDivElement | null) => {
        if (!element) return;

        const appID = parseInt(process.env.NEXT_PUBLIC_ZEGO_APP_ID!);
        const serverSecret = process.env.NEXT_PUBLIC_ZEGO_SERVER_SECRETE!;

        const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
            appID,
            serverSecret,
            roomId,
            uuid(),
            fullName || "User" + Date.now(),
            5000
        );

        const zp = ZegoUIKitPrebuilt.create(kitToken);

        zp.joinRoom({
            container: element,
            sharedLinks: [
                {
                    name: "Shareable link",
                    url: `${window.location.protocol}//${window.location.host}/${roomId}`,
                },
            ],
            scenario: {
                mode: ZegoUIKitPrebuilt.VideoConference,
            },
        });
    };

    return (
        <div
            ref={myMeeting}
            className="myCallContainer"
            style={{ width: "100vw", height: "100vh" }}></div>
    );
}
