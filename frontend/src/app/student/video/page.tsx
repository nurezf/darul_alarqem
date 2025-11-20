"use client";


import Image from "next/image";
import logo from "../../../../public/logo.png"
import useUserStore from "../../hooks/useUser"
import {useRouter} from "next/navigation";
import {useEffect, useState} from "react";
import {v4 as uuid} from "uuid";

const page = () => {

  // @ts-ignore
  const { fullName, setFullName } = useUserStore();
  const [roomId,setRoomId]=useState("");
  const router = useRouter();

  useEffect(() => {
    setFullName("");
  },[])

  return <div className="w-full h-screen">
    <section className="bg-gray-50 text-black">
      <div className="flex flex-col items-center justify-center gap-4">
        <Image src={logo} alt="logo" width={200} height={200}/>
        <div>
          <h1 className="text-2xl font-bold text-black">welcome to video conferencing</h1>
        </div>
        <div className="flex gap-4 items-center justify-center">
          <input type={"text"} placeholder={"enter full name"} id={"name"} className={"border-amber-500"}
                 onChange={(e) => setFullName(e.target.value)}
          />

        </div>
        <div>
          {fullName && fullName.length > 3 && <>
            <input type={"text"} placeholder={"enter room id"} id={"roomid"} className={"border-amber-500"}
                   onChange={(e) => setRoomId(e.target.value)}
            />
            <button
                onClick={() => router.push(`video/room/${roomId}`)}
                className={"bg-amber-400 p-2"} disabled={!roomId}>join

            </button>
          </>
          }
        </div>
        <div className="flex gap-4 items-center justify-center">
          <h3 className={"text-blue-500"} onClick={() => router.push(`video/room/${uuid()}`)}> create new room?</h3>

        </div>

      </div>
    </section>
  </div>
      ;
};

export default page;
