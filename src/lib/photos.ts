// Profile photos for the sample members (stock portraits from randomuser.me; the people are fictional).
// Members under 18 never get a photo: their avatar stays as initials.
const PHOTO_BY_NAME: Record<string, string> = {
  "Nabila Chowdhury": "nabila", "Dr. Farah Ahmed": "farah", "Tasnim Akter": "tasnim", "Rubina Islam": "rubina",
  "Dr. Lamia Karim": "lamia", "Nadia Rahman": "intl2", "Sharmin Akhter": "intl4", "Sumaiya Haque": "cd1",
  "Mehnaz Kabir": "cd3", "Afsana Mim": "gs1", "Raisa Chowdhury": "gs2", "Shirin Sultana": "gs4", "Nusaiba Ahmed": "gr1",
  "Imran Kabir": "imran", "Rafi Hossain": "rafi", "Dr. Nafis Hasan": "hasan", "Sabbir Karim": "karim", "Tahmid Alam": "intl3",
  "Arif Mahmud": "cd2", "Rezaul Karim": "cd4", "Mahbub Alam": "rc1", "Kawsar Ahmed": "rc2", "Junaid Rahman": "rc3", "Rehan Ali": "gr2",
};

export const photoFor = (name: string) => (PHOTO_BY_NAME[name] ? `/avatars/${PHOTO_BY_NAME[name]}.jpg` : undefined);
