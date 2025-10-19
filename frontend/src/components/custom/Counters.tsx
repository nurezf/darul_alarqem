import React from "react";
import CountUp from "react-countup";

const Counter = () => {
  return (
    <div className="flex justify-around  gap-10 text-center py-20 bg-gray-100 ">
      <div>
        <h2 className="text-4xl font-bold text-yellow-400">
          <CountUp end={1200} duration={3} />+
        </h2>
        <p className="text-black/80">ተማሪዎች</p>
      </div>
      <div>
        <h2 className="text-4xl font-bold text-yellow-400">
          <CountUp end={50} duration={3} />+
        </h2>
        <p className="text-black/80">አስተማሪዎች</p>
      </div>
      <div>
        <h2 className="text-4xl font-bold text-yellow-400">
          <CountUp end={10} duration={3} />+
        </h2>
        <p className="text-black/80">የትምህርት አቅራቢዎች</p>
      </div>
      <div>
        <h2 className="text-4xl font-bold text-yellow-400">
          <CountUp end={10} duration={3} />+
        </h2>
        <p className="text-black/80">የትምህርት አይነቶች</p>
      </div>
    </div>
  );
};

export default Counter;
