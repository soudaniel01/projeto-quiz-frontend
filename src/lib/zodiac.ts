export interface ZodiacSign {
  sign: string;
  element: string;
  message: string;
}

export function calculateZodiacSign(birthDate: Date): ZodiacSign {
  const month = birthDate.getMonth() + 1;
  const day = birthDate.getDate();

  const signs: { [key: string]: ZodiacSign } = {
    aquarius: { sign: 'Aquário', element: 'Ar', message: 'alma visionária e livre' },
    pisces: { sign: 'Peixes', element: 'Água', message: 'alma sensível e intuitiva' },
    aries: { sign: 'Áries', element: 'Fogo', message: 'alma corajosa e pioneira' },
    taurus: { sign: 'Touro', element: 'Terra', message: 'alma determinada e sensorial' },
    gemini: { sign: 'Gêmeos', element: 'Ar', message: 'alma curiosa e comunicativa' },
    cancer: { sign: 'Câncer', element: 'Água', message: 'alma sensível e profunda' },
    leo: { sign: 'Leão', element: 'Fogo', message: 'alma radiante e criativa' },
    virgo: { sign: 'Virgem', element: 'Terra', message: 'alma analítica e dedicada' },
    libra: { sign: 'Libra', element: 'Ar', message: 'alma equilibrada e harmoniosa' },
    scorpio: { sign: 'Escorpião', element: 'Água', message: 'alma intensa e transformadora' },
    sagittarius: { sign: 'Sagitário', element: 'Fogo', message: 'alma aventureira e filosófica' },
    capricorn: { sign: 'Capricórnio', element: 'Terra', message: 'alma ambiciosa e sábia' },
  };

  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return signs.aquarius;
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return signs.pisces;
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return signs.aries;
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return signs.taurus;
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return signs.gemini;
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return signs.cancer;
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return signs.leo;
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return signs.virgo;
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return signs.libra;
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return signs.scorpio;
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return signs.sagittarius;
  return signs.capricorn;
}
