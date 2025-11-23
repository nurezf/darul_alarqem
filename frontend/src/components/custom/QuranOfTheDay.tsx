"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";

const QuranOfTheDay = () => {
  const [ayah, setAyah] = useState<string | null>(null);
  const [ayahObject, setAyahObject] = useState<any>(null);
  const [amharicTranslation, setAmharicTranslation] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAyahAndTranslation = async () => {
      try {
        const ayahResp = await axios.get(
          "https://api.alquran.cloud/v1/ayah/random"
        );
        const ayahObj = ayahResp.data.data;
        setAyah(ayahObj.text);
        setAyahObject(ayahObj);

        const sura = ayahObj.surah.number;
        const number = ayahObj.numberInSurah;

        const translationKey = "amharic_zain";
        const transResp = await axios.get(
          `https://quranenc.com/api/v1/translation/aya/${translationKey}/${sura}/${number}`
        );

        setAmharicTranslation(transResp.data.result.translation);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchAyahAndTranslation();
  }, []);

  return (
    <section
      className="relative py-16 px-6 
                 bg-gradient-to-b from-gray-50 to-gray-100 text-gray-900 
                 dark:from-gray-900 dark:to-gray-800 dark:text-white transition-colors duration-500"
    >
      <div className="max-w-4xl mx-auto text-center">
        <div
          className="p-8 bg-white/70 dark:bg-white/10 backdrop-blur-xl 
                        rounded-3xl shadow-2xl border border-gray-200 dark:border-white/20 
                        hover:scale-[1.02] transition-all duration-300"
        >
          <h2 className="text-4xl font-extrabold text-amber-600 mb-6 drop-shadow-md">
            የዛሬ አያህ
          </h2>

          {loading ? (
            <p className="text-gray-600 dark:text-gray-400 animate-pulse">
              በመጫን ላይ...
            </p>
          ) : (
            <>
              {/* Surah + Ayah Number */}
              <h3 className="text-lg md:text-xl text-gray-700 dark:text-gray-300 font-semibold mb-4">
                ሱራ፦ {ayahObject.surah.name} ({ayahObject.surah.englishName})
                <span className="text-amber-600 ml-2">
                  — አያህ {ayahObject.numberInSurah}
                </span>
              </h3>

              {/* Arabic text */}
              <p
                dir="rtl"
                className="text-3xl md:text-4xl leading-loose arabic 
                           text-gray-900 dark:text-white mb-6"
              >
                {"﴿"}
                {ayah}
                {"﴾"}
              </p>

              <div className="h-px bg-gray-300/40 dark:bg-gray-600/40 w-2/3 mx-auto my-6"></div>

              {/* Amharic Translation */}
              <p className="text-lg md:text-xl text-gray-800 dark:text-gray-200 font-medium leading-relaxed">
                <span className="text-amber-600 font-semibold">ትርጉም፦ </span>
                {amharicTranslation}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Background Glow (dark mode only) */}
      <div
        className="absolute inset-0 -z-10 blur-[120px] opacity-30 
                      bg-gradient-to-r from-amber-500 to-yellow-400 hidden dark:block"
      ></div>
    </section>
  );
};

export default QuranOfTheDay;
