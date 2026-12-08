const KZ_USERS = {
    1:  { name: "Aigerim Seitkali",      username: "aigerim_s",   email: "aigerim.seitkali@mail.kz",    phone: "+7 (701) 245-18-36", street: "Abay Ave, 52",           district: "Almaly district" },
    2:  { name: "Nurlan Abenov",         username: "nurlan.ab",   email: "nurlan.abenov@gmail.com",     phone: "+7 (707) 318-42-75", street: "Dostyk Ave, 85",         district: "Medeu district" },
    3:  { name: "Dinara Zhaksylykova",   username: "dinara_zh",   email: "dinara.zh@inbox.kz",          phone: "+7 (747) 512-09-64", street: "Al-Farabi Ave, 77",      district: "Bostandyq district" },
    4:  { name: "Yerlan Tokhtarov",      username: "yerlan_t",    email: "yerlan.tokhtarov@mail.kz",    phone: "+7 (702) 674-31-20", street: "Tole Bi St, 101",        district: "Almaly district" },
    5:  { name: "Madina Nurpeisova",     username: "madina.n",    email: "madina.nurpeisova@gmail.com", phone: "+7 (775) 403-56-91", street: "Satpayev St, 30",        district: "Bostandyq district" },
    6:  { name: "Arman Bekmukhambetov",  username: "arman_bek",   email: "arman.bek@mail.kz",           phone: "+7 (705) 287-64-13", street: "Zhibek Zholy Ave, 50",   district: "Almaly district" },
    7:  { name: "Saule Ospanova",        username: "saule_o",     email: "saule.ospanova@inbox.kz",     phone: "+7 (708) 931-25-47", street: "Raiymbek Ave, 221",      district: "Zhetysu district" },
    8:  { name: "Daniyar Kenzhebekov",   username: "daniyar_k",   email: "daniyar.k@gmail.com",         phone: "+7 (777) 156-80-32", street: "Momyshuly St, 15",       district: "Auezov district" },
    9:  { name: "Zhanna Yermekova",      username: "zhanna.ye",   email: "zhanna.yermekova@mail.kz",    phone: "+7 (700) 642-17-58", street: "Suyunbay Ave, 89",       district: "Turksib district" },
    10: { name: "Askar Utepov",          username: "askar_u",     email: "askar.utepov@gmail.com",      phone: "+7 (771) 208-93-46", street: "Kabanbay Batyr St, 120", district: "Almaly district" }
};

function localizeUser(user) {
    let kz = KZ_USERS[user.id];
    if (!kz) {
        return user;
    }
    return {
        id: user.id,
        name: kz.name,
        username: kz.username,
        email: kz.email,
        phone: kz.phone,
        address: {
            street: kz.street,
            district: kz.district,
            city: "Almaty"
        }
    };
}
