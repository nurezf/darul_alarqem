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
        // First, fetch a random ayah
        const ayahResp = await axios.get(
          "https://api.alquran.cloud/v1/ayah/random"
        );
        const ayahObj = ayahResp.data.data;
        setAyah(ayahObj.text);
        console.log(ayahObj.text);

        setAyahObject(ayahObj);

        // Now fetch the Amharic translation for that ayah
        // Suppose we know the sura number and ayah number from the API
        const sura = ayahObj.surah.number;
        const number = ayahObj.numberInSurah;

        // Change translation_key to what QuranEnc uses for Amharic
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
    <div className="p-6 bg-white/40 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 max-w-4xl mx-auto text-center my-10">
      <h2 className="text-3xl font-bold text-amber-600 mb-4">የዛሬ አያህ</h2>

      {loading ? (
        <p className="text-gray-600 animate-pulse">በመጫን ላይ...</p>
      ) : (
        <>
          {/* Surah + Ayah Number */}
          <h3 className="text-lg text-gray-700 font-semibold mb-2">
            ሱራ፦ {ayahObject.surah.name} ({ayahObject.surah.englishName})
            <span className="text-amber-600">
              — Ayah {ayahObject.numberInSurah}
            </span>
          </h3>

          {/* Arabic text */}
          <p
            dir="rtl"
            className="text-2xl leading-loose arabic text-gray-900 mb-4"
          >
            {"﴿"}
            {ayah}
            {"﴾"}
          </p>

          <div className="h-px bg-gray-300/40 w-2/3 mx-auto my-4"></div>

          {/* Amharic Translation */}
          <p className="text-lg text-gray-800 font-medium">
            <span className="text-amber-600 font-semibold">ትርጉም፦ </span>
            {amharicTranslation}
          </p>
        </>
      )}
    </div>
  );
};

export default QuranOfTheDay;
