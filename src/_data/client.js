module.exports = {
    name: "Golf Cottage",
    email: "munrojulie36@gmail.com",
    phoneForTel: "+44771321882",
    phoneFormatted: "0771321882",
    address: {
        lineOne: "Golf Cottage, 36",
        lineTwo: "Main Street",
        city: "Gullane",
        state: "East Lothian",
        zip: "EH31 2AA",
        country: "Scotland",
        mapLink: "",
    },
    socials: {
        facebook: "",
        instagram: "",
    },
    //! Include the file protocol (https://) and NO trailing slash
    domain: "https://www.example.com",
    isProduction: process.env.ELEVENTY_ENV === "PROD",
};
