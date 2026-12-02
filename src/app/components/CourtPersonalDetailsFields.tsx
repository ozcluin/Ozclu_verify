"use client";

import React, { useState } from "react";
import {
  FileText,
  UploadCloud,
  X,
  ChevronDown,
  MapPin,
  Trash2,
  Plus,
  Lock,
} from "lucide-react";
import { Country, State, City } from "country-state-city";
import { INDIAN_STATES } from "src/lib/courts-mapping";

export interface CourtAddressItem {
  address: string;
  city: string;
  state: string;
  country: string;
  stateCode: string;
  districtCode: string;
  fromYear: number;
  toYear: number;
}

interface CourtPersonalDetailsFieldsProps {
  // Candidate Full Name & DOB
  candidateName: string;
  setCandidateName: (v: string) => void;
  candidateNamePlaceholder?: string;
  candidateDob: string;
  setCandidateDob: (v: string) => void;

  // ID Proof
  idProofType: string;
  setIdProofType: (v: string) => void;
  idProofNumber: string;
  setIdProofNumber: (v: string) => void;
  idProofFile?: string | null;
  setIdProofFile?: (v: string | null) => void;
  idProofFileName?: string;
  setIdProofFileName?: (v: string) => void;

  // Family Details
  fatherName: string;
  setFatherName: (v: string) => void;
  motherName: string;
  setMotherName: (v: string) => void;
  gender: string;
  setGender: (v: string) => void;
  isMarried: boolean;
  setIsMarried: (v: boolean) => void;
  husbandName: string;
  setHusbandName: (v: string) => void;

  // Addresses
  addresses: CourtAddressItem[];
  setAddresses: React.Dispatch<React.SetStateAction<CourtAddressItem[]>>;
  defaultCountry?: string;
  lockCountry?: boolean;

  // General Props
  disabled?: boolean;
  onError?: (msg: string) => void;
  colorTheme?: "emerald" | "indigo" | "rose" | "amber" | "teal" | "blue";
}

const getCuratedStatesForCountry = (
  countryName: string,
  sortedIndianStates: Array<{ code: string; name: string }>
): Array<{ name: string; code: string }> => {
  if (!countryName) return [];

  if (countryName === "India") {
    return sortedIndianStates.map((s) => ({ name: s.name, code: s.code }));
  }

  if (countryName === "South Africa") {
    return [
      { name: "Eastern Cape", code: "EC" },
      { name: "Free State", code: "FS" },
      { name: "Gauteng", code: "GP" },
      { name: "KwaZulu-Natal", code: "KZN" },
      { name: "Limpopo", code: "LP" },
      { name: "Mpumalanga", code: "MP" },
      { name: "North West", code: "NW" },
      { name: "Northern Cape", code: "NC" },
      { name: "Western Cape", code: "WC" },
    ];
  }

  if (countryName === "United Kingdom") {
    return [
      { name: "England & Wales (All Divisions)", code: "EW" },
      { name: "Greater London", code: "GL" },
      { name: "South East England", code: "SE" },
      { name: "South West England", code: "SW" },
      { name: "West Midlands", code: "WM" },
      { name: "East Midlands", code: "EM" },
      { name: "North West England", code: "NW" },
      { name: "North East England", code: "NE" },
      { name: "Yorkshire & the Humber", code: "YH" },
      { name: "East of England", code: "EE" },
      { name: "Wales (Cymru)", code: "WLS" },
      { name: "Scotland", code: "SCT" },
      { name: "Northern Ireland", code: "NIR" },
    ];
  }

  if (countryName === "Malaysia") {
    return [
      { name: "Kuala Lumpur", code: "MY-14" },
      { name: "Selangor", code: "MY-10" },
      { name: "Johor", code: "MY-01" },
      { name: "Penang (Pulau Pinang)", code: "MY-07" },
      { name: "Perak", code: "MY-08" },
      { name: "Sabah", code: "MY-12" },
      { name: "Sarawak", code: "MY-13" },
      { name: "Kedah", code: "MY-02" },
      { name: "Kelantan", code: "MY-03" },
      { name: "Malacca (Melaka)", code: "MY-04" },
      { name: "Negeri Sembilan", code: "MY-05" },
      { name: "Pahang", code: "MY-06" },
      { name: "Perlis", code: "MY-09" },
      { name: "Terengganu", code: "MY-11" },
      { name: "Putrajaya", code: "MY-16" },
      { name: "Labuan", code: "MY-15" },
    ];
  }

  if (countryName === "Singapore") {
    return [
      { name: "Central Singapore", code: "SG-01" },
      { name: "North East", code: "SG-02" },
      { name: "North West", code: "SG-03" },
      { name: "South East", code: "SG-04" },
      { name: "South West", code: "SG-05" },
      { name: "Singapore (Island-wide)", code: "SG-ALL" },
    ];
  }

  if (countryName === "Philippines") {
    const primaryPh = [
      { name: "Metro Manila (NCR)", code: "PH-00" },
      { name: "Cebu (Visayas)", code: "PH-CEB" },
      { name: "Davao del Sur (Mindanao)", code: "PH-DAV" },
      { name: "Pampanga (Central Luzon)", code: "PH-PAM" },
      { name: "Cavite (Calabarzon)", code: "PH-CAV" },
      { name: "Laguna", code: "PH-LAG" },
      { name: "Batangas", code: "PH-BAT" },
      { name: "Iloilo (Western Visayas)", code: "PH-ILO" },
      { name: "Misamis Oriental (Cagayan de Oro)", code: "PH-CDO" },
    ];
    const phStates = State.getStatesOfCountry("PH") || [];
    const restPh = phStates
      .filter((s) => !primaryPh.some((p) => p.name.toLowerCase() === s.name.toLowerCase()))
      .map((s) => ({ name: s.name, code: s.isoCode }));
    return [...primaryPh, ...restPh];
  }

  if (countryName === "Eswatini" || countryName === "Swaziland") {
    return [
      { name: "Hhohho (Mbabane, Piggs Peak)", code: "HH" },
      { name: "Manzini (Manzini, Matsapha)", code: "MA" },
      { name: "Lubombo (Siteki, Big Bend)", code: "LU" },
      { name: "Shiselweni (Nhlangano, Hlatikulu)", code: "SH" },
    ];
  }

  if (countryName === "Ghana") {
    return [
      { name: "Greater Accra Region", code: "GA" },
      { name: "Ashanti Region", code: "AH" },
      { name: "Central Region", code: "CP" },
      { name: "Eastern Region", code: "EP" },
      { name: "Western Region", code: "WP" },
      { name: "Western North Region", code: "WN" },
      { name: "Volta Region", code: "VR" },
      { name: "Oti Region", code: "OT" },
      { name: "Northern Region", code: "NP" },
      { name: "Savannah Region", code: "SV" },
      { name: "North East Region", code: "NE" },
      { name: "Upper East Region", code: "UE" },
      { name: "Upper West Region", code: "UW" },
      { name: "Bono Region", code: "BO" },
      { name: "Bono East Region", code: "BE" },
      { name: "Ahafo Region", code: "AF" },
    ];
  }

  const countryObj = Country.getAllCountries().find(
    (c) => c.name.toLowerCase() === countryName.toLowerCase()
  );
  if (countryObj) {
    const states = State.getStatesOfCountry(countryObj.isoCode);
    if (states.length > 0) {
      return states
        .map((s) => ({ name: s.name, code: s.isoCode }))
        .sort((a, b) => a.name.localeCompare(b.name));
    }
  }

  return [];
};

const getCuratedCitiesForState = (
  countryName: string,
  stateNameOrCode: string,
  districtsCache: Record<string, { loading: boolean; districts: Array<{ value: string; name: string }> }>
): Array<{ name: string; value: string }> => {
  if (!countryName || !stateNameOrCode) return [];

  if (countryName === "India") {
    return (districtsCache[stateNameOrCode]?.districts || []).map((d) => ({
      name: d.name,
      value: d.value,
    }));
  }

  if (countryName === "Eswatini" || countryName === "Swaziland") {
    const eswCities: Record<string, string[]> = {
      "HH": ["Mbabane", "Piggs Peak", "Lobamba", "Bulembu", "Nkhaba", "Hhukwini"],
      "MA": ["Manzini", "Matsapha", "Malkerns", "Bhunya", "Mhlambanyatsi", "Sidvokodvo", "Ekukhanyeni", "Kwaluseni", "Ngwempisi", "Ntondozi"],
      "LU": ["Siteki", "Big Bend", "Mhlume", "Simunye", "Tshaneni", "Lomahasha", "Nsoko", "Vuvulane", "Dvokodvweni"],
      "SH": ["Nhlangano", "Hlatikulu", "Lavumisa", "Hluti", "Kubuta", "Matsanjeni", "Ngudzeni", "Nkwene", "Sigwe", "Zombodze"],
    };
    const cleanCode = stateNameOrCode.startsWith("Other:") ? stateNameOrCode.substring(6) : stateNameOrCode;
    const list = eswCities[cleanCode] || eswCities[stateNameOrCode] || [];
    if (list.length > 0) {
      return list.map(c => ({ name: c, value: c }));
    }
  }

  if (countryName === "Ghana") {
    const ghCities: Record<string, string[]> = {
      "GA": ["Accra", "Tema", "Madina", "Adenta", "Ashaiman", "Ga East", "Ga West", "Teshie", "Nungua", "Kasoa (Border)", "Dome", "Achimota", "Osu", "Labadi"],
      "AH": ["Kumasi", "Obuasi", "Ejisu", "Mampong", "Konongo", "Tafo", "Asokwa", "Bekwai", "Offinso", "Tepa"],
      "CP": ["Cape Coast", "Winneba", "Kasoa", "Mankessim", "Elmina", "Saltpond", "Swedru", "Dunkwa-on-Offin"],
      "EP": ["Koforidua", "Nkawkaw", "Suhum", "Akosombo", "Nsawam", "Oda (Akim Oda)", "Asamankese", "Somanya", "Kibi"],
      "WP": ["Sekondi-Takoradi", "Tarkwa", "Axim", "Prestea", "Elubo", "Bogoso", "Shama", "Half Assini"],
      "WN": ["Sefwi Wiawso", "Bibiani", "Juaboso", "Bodi", "Enchi", "Dadieso"],
      "VR": ["Ho", "Keta", "Hohoe", "Aflao", "Anloga", "Sogakope", "Kpando", "Dzodze", "Akatsi"],
      "OT": ["Dambai", "Nkwanta", "Jasikan", "Kadjebi", "Kete Krachi", "Chinderi"],
      "NP": ["Tamale", "Yendi", "Savelugu", "Bimbilla", "Gushegu", "Kumbungu"],
      "SV": ["Damongo", "Salaga", "Bole", "Buipe", "Sawla", "Daboya"],
      "NE": ["Nalerigu", "Walewale", "Gambaga", "Bunkpurugu", "Chereponi"],
      "UE": ["Bolgatanga", "Navrongo", "Bawku", "Paga", "Zebilla", "Bongo"],
      "UW": ["Wa", "Lawra", "Jirapa", "Nandom", "Tumu", "Nadawli"],
      "BO": ["Sunyani", "Berekum", "Dormaa Ahenkro", "Wenchi", "Sampa"],
      "BE": ["Techiman", "Kintampo", "Atebubu", "Nkoranza", "Yeji", "Prang"],
      "AF": ["Goaso", "Duayaw Nkwanta", "Bechem", "Kenyasi", "Hwidiem"],
    };
    const cleanCode = stateNameOrCode.startsWith("Other:") ? stateNameOrCode.substring(6) : stateNameOrCode;
    const list = ghCities[cleanCode] || ghCities[stateNameOrCode] || [];
    if (list.length > 0) {
      return list.map(c => ({ name: c, value: c }));
    }
  }

  if (countryName === "Singapore") {
    const cleanCode = stateNameOrCode.startsWith("Other:") ? stateNameOrCode.substring(6) : stateNameOrCode;
    const sgRegionTowns: Record<string, string[]> = {
      "SG-01": [
        "Toa Payoh", "Novena", "Bishan", "Ang Mo Kio", "Kallang",
        "Whampoa", "Queenstown", "Bukit Merah", "Tiong Bahru", "Orchard",
        "River Valley", "Tanglin", "Bukit Timah", "Rochor", "Outram",
        "Marina Bay", "Downtown Core", "Museum", "Newton", "Geylang",
      ],
      "SG-02": [
        "Hougang", "Sengkang", "Punggol", "Serangoon", "Pasir Ris",
        "Tampines", "Paya Lebar", "Kovan", "Lorong Ah Soo", "Upper Serangoon",
      ],
      "SG-03": [
        "Woodlands", "Yishun", "Sembawang", "Admiralty", "Marsiling",
        "Choa Chu Kang", "Bukit Panjang", "Bukit Batok", "Lim Chu Kang", "Mandai",
        "Kranji", "Sungei Kadut",
      ],
      "SG-04": [
        "Bedok", "Marine Parade", "Changi", "East Coast", "Katong",
        "Siglap", "Tanjong Katong", "Chai Chee", "Simei", "Tanah Merah",
        "Upper East Coast", "Kembangan",
      ],
      "SG-05": [
        "Jurong East", "Jurong West", "Clementi", "Buona Vista", "Dover",
        "Boon Lay", "Pioneer", "Tuas", "Kent Ridge", "West Coast",
        "Ayer Rajah", "Telok Blangah", "Harbourfront",
      ],
      "SG-ALL": [
        "Singapore (Central)", "Singapore (North East)", "Singapore (North West)",
        "Singapore (South East)", "Singapore (South West)",
      ],
    };
    const regionTowns = sgRegionTowns[cleanCode.toUpperCase()];
    if (regionTowns) {
      return regionTowns.map((name) => ({ name, value: name }));
    }
    return sgRegionTowns["SG-01"].map((name) => ({ name, value: name }));
  }

  if (countryName === "South Africa") {
    const cleanCode = stateNameOrCode.startsWith("Other:") ? stateNameOrCode.substring(6) : stateNameOrCode;
    const zaStates = State.getStatesOfCountry("ZA");
    const stateObj = zaStates.find(
      (s) =>
        s.isoCode.toLowerCase() === cleanCode.toLowerCase() ||
        s.name.toLowerCase() === cleanCode.toLowerCase()
    );
    if (stateObj) {
      const cities = City.getCitiesOfState("ZA", stateObj.isoCode);
      if (cities && cities.length > 0) {
        return cities.map((c) => ({ name: c.name, value: c.name })).sort((a, b) => a.name.localeCompare(b.name));
      }
    }
  }

  if (countryName === "Malaysia") {
    const cleanCode = stateNameOrCode.startsWith("Other:") ? stateNameOrCode.substring(6) : stateNameOrCode;
    const myStateCities: Record<string, string[]> = {
      "MY-14": [
        "Kuala Lumpur City Centre", "Bukit Bintang", "Cheras", "Wangsa Maju", "Setapak",
        "Kepong", "Segambut", "Titiwangsa", "Batu", "Lembah Pantai",
        "Setiawangsa", "Bandar Tun Razak", "Sentul", "Dang Wangi", "Pudu",
      ],
      "MY-10": [
        "Petaling Jaya", "Shah Alam", "Subang Jaya", "Klang", "Ampang",
        "Kajang", "Puchong", "Rawang", "Sepang", "Cyberjaya",
        "Banting", "Kuala Selangor", "Sungai Buloh", "Gombak", "Hulu Langat",
        "Bangi", "Semenyih", "Seri Kembangan", "Dengkil", "Batang Berjuntai",
      ],
      "MY-01": [
        "Johor Bahru", "Iskandar Puteri", "Pasir Gudang", "Kulai", "Kluang",
        "Muar", "Batu Pahat", "Pontian", "Segamat", "Kota Tinggi",
        "Mersing", "Tangkak", "Simpang Renggam", "Yong Peng", "Chaah",
      ],
      "MY-07": [
        "George Town", "Butterworth", "Bukit Mertajam", "Nibong Tebal", "Bayan Lepas",
        "Tanjung Bungah", "Air Itam", "Jelutong", "Seberang Perai", "Balik Pulau",
        "Kepala Batas", "Tasek Gelugor", "Batu Ferringhi", "Sungai Jawi", "Permatang Pauh",
      ],
      "MY-08": [
        "Ipoh", "Taiping", "Teluk Intan", "Sitiawan", "Manjung",
        "Kampar", "Kuala Kangsar", "Batu Gajah", "Sungai Siput", "Tapah",
        "Gopeng", "Lumut", "Tanjung Malim", "Lenggong", "Gerik",
      ],
      "MY-12": [
        "Kota Kinabalu", "Sandakan", "Tawau", "Lahad Datu", "Keningau",
        "Beaufort", "Semporna", "Kudat", "Papar", "Ranau",
        "Kinarut", "Penampang", "Tuaran", "Kunak", "Beluran",
      ],
      "MY-13": [
        "Kuching", "Miri", "Sibu", "Bintulu", "Limbang",
        "Sarikei", "Sri Aman", "Kapit", "Lawas", "Mukah",
        "Betong", "Saratok", "Lundu", "Serian", "Marudi",
      ],
      "MY-02": [
        "Alor Setar", "Sungai Petani", "Kulim", "Langkawi", "Jitra",
        "Changlun", "Yan", "Baling", "Pendang", "Gurun",
        "Pokok Sena", "Kuala Kedah", "Bedong", "Padang Serai", "Bandar Baharu",
      ],
      "MY-03": [
        "Kota Bharu", "Pasir Mas", "Tanah Merah", "Machang", "Kuala Krai",
        "Tumpat", "Bachok", "Gua Musang", "Pasir Puteh", "Jeli",
      ],
      "MY-04": [
        "Melaka City", "Ayer Keroh", "Alor Gajah", "Jasin", "Masjid Tanah",
        "Bemban", "Batu Berendam", "Durian Tunggal", "Selandar", "Merlimau",
      ],
      "MY-05": [
        "Seremban", "Port Dickson", "Nilai", "Bahau", "Kuala Pilah",
        "Tampin", "Jelebu", "Rembau", "Gemencheh", "Mantin",
      ],
      "MY-06": [
        "Kuantan", "Temerloh", "Bentong", "Raub", "Jerantut",
        "Pekan", "Rompin", "Kuala Lipis", "Bera", "Cameron Highlands",
        "Maran", "Chenor", "Gambang", "Bukit Tinggi", "Triang",
      ],
      "MY-09": [
        "Kangar", "Arau", "Padang Besar", "Kuala Perlis", "Beseri",
      ],
      "MY-11": [
        "Kuala Terengganu", "Kemaman", "Dungun", "Marang", "Besut",
        "Hulu Terengganu", "Setiu", "Kuala Besut", "Chukai", "Kerteh",
      ],
      "MY-16": [
        "Putrajaya", "Precinct 1", "Precinct 2", "Precinct 15", "Precinct 16",
      ],
      "MY-15": [
        "Labuan Town (Victoria)", "Labuan Financial Park", "Rancha-Rancha",
      ],
    };
    const stateCities = myStateCities[cleanCode.toUpperCase()];
    if (stateCities) {
      return stateCities.map((name) => ({ name, value: name }));
    }
    return [];
  }

  if (countryName === "Philippines") {
    const cleanCode = stateNameOrCode.startsWith("Other:") ? stateNameOrCode.substring(6) : stateNameOrCode;
    // Curated cities for the primary provinces (custom codes that don't match library)
    const phPrimaryCities: Record<string, string[]> = {
      "PH-00": [
        "Quezon City", "Manila", "Makati", "Pasig", "Taguig",
        "Mandaluyong", "San Juan", "Pasay", "Parañaque", "Las Piñas",
        "Muntinlupa", "Marikina", "Caloocan", "Valenzuela", "Malabon",
        "Navotas", "Pateros",
      ],
      "PH-CEB": [
        "Cebu City", "Mandaue", "Lapu-Lapu", "Talisay", "Danao",
        "Naga", "Carcar", "Toledo", "Bogo", "Consolacion",
        "Liloan", "Minglanilla", "Compostela", "Moalboal", "Argao",
      ],
      "PH-DAV": [
        "Davao City", "Digos", "Santa Cruz", "Bansalan", "Hagonoy",
        "Sulop", "Padada", "Malalag", "Matanao", "Kiblawan",
      ],
      "PH-PAM": [
        "San Fernando", "Angeles City", "Mabalacat", "Porac", "Arayat",
        "Guagua", "Lubao", "Mexico", "Apalit", "Macabebe",
        "Bacolor", "Magalang", "Sasmuan", "Floridablanca", "Candaba",
      ],
      "PH-CAV": [
        "Bacoor", "Imus", "Dasmariñas", "General Trias", "Cavite City",
        "Trece Martires", "Tagaytay", "Silang", "Kawit", "Rosario",
        "Noveleta", "Tanza", "Naic", "Maragondon", "Amadeo",
      ],
      "PH-LAG": [
        "San Pedro", "Biñan", "Santa Rosa", "Cabuyao", "Calamba",
        "Los Baños", "Bay", "San Pablo", "Pagsanjan", "Pakil",
        "Nagcarlan", "Liliw", "Majayjay", "Siniloan", "Pangil",
      ],
      "PH-BAT": [
        "Batangas City", "Lipa", "Tanauan", "Santo Tomas", "Nasugbu",
        "Balayan", "Rosario", "San Jose", "Calaca", "Lemery",
        "Bauan", "Mabini", "Calatagan", "Laurel", "Malvar",
      ],
      "PH-ILO": [
        "Iloilo City", "Oton", "Pavia", "Santa Barbara", "Cabatuan",
        "Molo", "Jaro", "La Paz", "Mandurriao", "Arevalo",
        "Leganes", "Zarraga", "Dumangas", "Passi", "San Miguel",
      ],
      "PH-CDO": [
        "Cagayan de Oro", "Gingoog", "Villanueva", "Tagoloan", "Jasaan",
        "El Salvador", "Opol", "Alubijid", "Laguindingan", "Initao",
        "Manticao", "Lugait", "Naawan", "Libertad", "Balingasag",
      ],
    };
    const primaryCities = phPrimaryCities[cleanCode.toUpperCase()];
    if (primaryCities) {
      return primaryCities.map((name) => ({ name, value: name }));
    }
    // Fallback to library for the rest of the provinces (whose codes match)
    const phStates = State.getStatesOfCountry("PH");
    const stateObj = phStates.find(
      (s) =>
        s.isoCode.toLowerCase() === cleanCode.toLowerCase() ||
        s.name.toLowerCase() === cleanCode.toLowerCase()
    );
    if (stateObj) {
      const cities = City.getCitiesOfState("PH", stateObj.isoCode);
      if (cities && cities.length > 0) {
        return cities.map((c) => ({ name: c.name, value: c.name })).sort((a, b) => a.name.localeCompare(b.name));
      }
    }
    return [];
  }

  if (countryName === "United Kingdom") {
    const cleanCode = stateNameOrCode.startsWith("Other:") ? stateNameOrCode.substring(6) : stateNameOrCode;
    const ukRegionCities: Record<string, string[]> = {
      EW: [
        "London", "Birmingham", "Manchester", "Leeds", "Liverpool", "Sheffield",
        "Bristol", "Newcastle upon Tyne", "Nottingham", "Cardiff", "Edinburgh",
        "Glasgow", "Belfast", "Southampton", "Leicester", "Coventry", "Bradford",
        "Reading", "Cambridge", "Oxford", "Swansea", "Aberdeen", "Derby",
        "Plymouth", "Wolverhampton", "Sunderland", "Preston", "Exeter",
      ],
      GL: [
        "City of London", "Westminster", "Camden", "Southwark", "Greenwich",
        "Croydon", "Kensington & Chelsea", "Islington", "Hackney", "Lambeth",
        "Ealing", "Barnet", "Wandsworth", "Tower Hamlets", "Hammersmith & Fulham",
        "Lewisham", "Brent", "Newham", "Haringey", "Enfield", "Hounslow",
        "Redbridge", "Hillingdon", "Bromley", "Harrow", "Merton", "Sutton",
        "Richmond upon Thames", "Kingston upon Thames", "Havering", "Barking & Dagenham",
        "Bexley", "Waltham Forest",
      ],
      SE: [
        "Oxford", "Reading", "Brighton & Hove", "Southampton", "Portsmouth",
        "Canterbury", "Guildford", "Milton Keynes", "Slough", "Maidstone",
        "Winchester", "Luton", "Aylesbury", "Basingstoke", "Woking",
        "Crawley", "Hastings", "Chatham", "High Wycombe", "Tunbridge Wells",
        "Chichester", "Margate", "Folkestone", "Ashford", "Dover",
      ],
      SW: [
        "Bristol", "Bath", "Exeter", "Plymouth", "Bournemouth", "Gloucester",
        "Swindon", "Cheltenham", "Salisbury", "Torquay", "Truro",
        "Taunton", "Poole", "Yeovil", "Barnstaple", "Dorchester",
        "Weymouth", "Weston-super-Mare", "Bridgwater", "Falmouth",
      ],
      WM: [
        "Birmingham", "Coventry", "Wolverhampton", "Solihull", "Dudley",
        "Walsall", "Stoke-on-Trent", "West Bromwich", "Telford", "Worcester",
        "Hereford", "Shrewsbury", "Warwick", "Nuneaton", "Stafford",
        "Leamington Spa", "Cannock", "Tamworth", "Lichfield", "Redditch",
      ],
      EM: [
        "Nottingham", "Leicester", "Derby", "Northampton", "Lincoln",
        "Mansfield", "Chesterfield", "Loughborough", "Kettering", "Corby",
        "Wellingborough", "Boston", "Grantham", "Newark-on-Trent", "Hinckley",
        "Worksop", "Ilkeston", "Melton Mowbray", "Buxton", "Matlock",
      ],
      NW: [
        "Manchester", "Liverpool", "Salford", "Preston", "Bolton",
        "Warrington", "Chester", "Blackpool", "Blackburn", "Lancaster",
        "Burnley", "Stockport", "Wigan", "Rochdale", "Oldham",
        "Bury", "Crewe", "Macclesfield", "St Helens", "Carlisle",
        "Barrow-in-Furness", "Kendal", "Birkenhead", "Widnes", "Runcorn",
      ],
      NE: [
        "Newcastle upon Tyne", "Sunderland", "Durham", "Middlesbrough",
        "Darlington", "Gateshead", "Hartlepool", "South Shields",
        "Stockton-on-Tees", "Redcar", "Washington", "Blyth",
        "Cramlington", "Berwick-upon-Tweed", "Consett", "Bishop Auckland",
        "Morpeth", "Hexham", "Whitley Bay", "Alnwick",
      ],
      YH: [
        "Leeds", "Sheffield", "Bradford", "York", "Kingston upon Hull",
        "Huddersfield", "Wakefield", "Doncaster", "Rotherham", "Harrogate",
        "Halifax", "Barnsley", "Scunthorpe", "Grimsby", "Dewsbury",
        "Scarborough", "Pontefract", "Keighley", "Bridlington", "Selby",
        "Skipton", "Goole", "Beverley", "Ripon", "Batley",
      ],
      EE: [
        "Cambridge", "Norwich", "Ipswich", "Peterborough", "Chelmsford",
        "Colchester", "Watford", "Bedford", "St Albans", "Southend-on-Sea",
        "Basildon", "Harlow", "Stevenage", "Hemel Hempstead", "King's Lynn",
        "Bury St Edmunds", "Great Yarmouth", "Lowestoft", "Braintree",
        "Hertford", "Huntingdon", "Thetford", "Clacton-on-Sea",
      ],
      WLS: [
        "Cardiff", "Swansea", "Newport", "Wrexham", "Mold", "Caernarfon",
        "Merthyr Tydfil", "Bridgend", "Llanelli", "Bangor", "Aberystwyth",
        "Haverfordwest", "Carmarthen", "Neath", "Port Talbot", "Pontypridd",
        "Barry", "Rhyl", "Colwyn Bay", "Welshpool", "Dolgellau",
      ],
      SCT: [
        "Edinburgh", "Glasgow", "Aberdeen", "Dundee", "Inverness",
        "Stirling", "Perth", "Paisley", "Kilmarnock", "Falkirk",
        "Ayr", "Dunfermline", "Livingston", "Hamilton", "Dumfries",
        "Kirkcaldy", "Greenock", "Elgin", "Peterhead", "Fort William",
        "Oban", "Lerwick", "Stornoway", "Wick", "Selkirk",
      ],
      NIR: [
        "Belfast", "Derry / Londonderry", "Lisburn", "Newry", "Armagh",
        "Craigavon", "Antrim", "Enniskillen", "Ballymena", "Coleraine",
        "Omagh", "Newtownards", "Bangor", "Downpatrick", "Larne",
        "Carrickfergus", "Cookstown", "Dungannon", "Strabane", "Magherafelt",
      ],
    };
    const regionCities = ukRegionCities[cleanCode.toUpperCase()];
    if (regionCities) {
      return regionCities.map((name) => ({ name, value: name }));
    }
    // Fallback: return all major UK cities if region code unrecognised
    return (ukRegionCities["EW"] || []).map((name) => ({ name, value: name }));
  }

  const countryObj = Country.getAllCountries().find(
    (c) => c.name.toLowerCase() === countryName.toLowerCase()
  );
  if (countryObj) {
    const states = State.getStatesOfCountry(countryObj.isoCode);
    const cleanCode = stateNameOrCode.startsWith("Other:") ? stateNameOrCode.substring(6) : stateNameOrCode;
    const stateObj = states.find(
      (s) =>
        s.isoCode.toLowerCase() === cleanCode.toLowerCase() ||
        s.name.toLowerCase() === cleanCode.toLowerCase()
    );
    if (stateObj) {
      const cities = City.getCitiesOfState(countryObj.isoCode, stateObj.isoCode);
      if (cities && cities.length > 0) {
        return cities.map((c) => ({ name: c.name, value: c.name })).sort((a, b) => a.name.localeCompare(b.name));
      }
    }
    const allCities = City.getCitiesOfCountry(countryObj.isoCode) || [];
    if (allCities.length > 0) {
      return Array.from(new Set(allCities.map((c) => c.name)))
        .slice(0, 150)
        .map((name) => ({ name, value: name }))
        .sort((a, b) => a.name.localeCompare(b.name));
    }
  }

  return [];
};

export default function CourtPersonalDetailsFields({
  candidateName,
  setCandidateName,
  candidateNamePlaceholder = "Enter candidate's full legal name",
  candidateDob,
  setCandidateDob,
  idProofType,
  setIdProofType,
  idProofNumber,
  setIdProofNumber,
  idProofFile,
  setIdProofFile,
  idProofFileName,
  setIdProofFileName,
  fatherName,
  setFatherName,
  motherName,
  setMotherName,
  gender,
  setGender,
  isMarried,
  setIsMarried,
  husbandName,
  setHusbandName,
  addresses,
  setAddresses,
  defaultCountry = "India",
  lockCountry = true,
  disabled = false,
  onError,
  colorTheme = "emerald",
}: CourtPersonalDetailsFieldsProps) {
  const currentYear = new Date().getFullYear();
  const [districtsCache, setDistrictsCache] = useState<
    Record<string, { loading: boolean; districts: Array<{ value: string; name: string }> }>
  >({});

  // Cascading Indian district fetcher if country is India
  const fetchDistrictsForState = async (stateCode: string) => {
    if (!stateCode || stateCode === "Other" || stateCode.startsWith("Other:")) return;
    if (districtsCache[stateCode]?.districts?.length > 0 || districtsCache[stateCode]?.loading) return;

    setDistrictsCache((prev) => ({
      ...prev,
      [stateCode]: { loading: true, districts: [] },
    }));

    try {
      const res = await fetch(`/api/ecourts-districts?stateCode=${encodeURIComponent(stateCode)}`);
      const data = await res.json();
      if (data.districts && Array.isArray(data.districts)) {
        setDistrictsCache((prev) => ({
          ...prev,
          [stateCode]: { loading: false, districts: data.districts },
        }));
      } else {
        setDistrictsCache((prev) => ({
          ...prev,
          [stateCode]: { loading: false, districts: [] },
        }));
      }
    } catch {
      setDistrictsCache((prev) => ({
        ...prev,
        [stateCode]: { loading: false, districts: [] },
      }));
    }
  };

  const addAddress = () => {
    setAddresses((prev) => [
      ...prev,
      {
        address: "",
        city: "",
        state: "",
        country: defaultCountry,
        stateCode: "",
        districtCode: "",
        fromYear: currentYear - 2,
        toYear: currentYear,
      },
    ]);
  };

  const removeAddress = (index: number) => {
    if (addresses.length <= 1) return;
    setAddresses((prev) => prev.filter((_, i) => i !== index));
  };

  const updateAddress = (index: number, field: keyof CourtAddressItem, value: any) => {
    setAddresses((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  // Color theme helpers
  const themeFocusRing =
    colorTheme === "indigo"
      ? "focus:ring-indigo-500/20 focus:border-indigo-600"
      : colorTheme === "rose"
      ? "focus:ring-rose-500/20 focus:border-[#751C24]"
      : colorTheme === "amber"
      ? "focus:ring-amber-500/20 focus:border-[#78350f]"
      : colorTheme === "teal"
      ? "focus:ring-teal-500/20 focus:border-teal-600"
      : colorTheme === "blue"
      ? "focus:ring-blue-500/20 focus:border-blue-600"
      : "focus:ring-emerald-500/20 focus:border-emerald-600";

  const themeSwitchBg =
    colorTheme === "indigo"
      ? "bg-indigo-600"
      : colorTheme === "rose"
      ? "bg-[#751C24]"
      : colorTheme === "amber"
      ? "bg-[#78350f]"
      : colorTheme === "teal"
      ? "bg-teal-600"
      : colorTheme === "blue"
      ? "bg-blue-600"
      : "bg-emerald-600";

  const themeSwitchText =
    colorTheme === "indigo"
      ? "text-indigo-800"
      : colorTheme === "rose"
      ? "text-[#751C24]"
      : colorTheme === "amber"
      ? "text-[#78350f]"
      : colorTheme === "teal"
      ? "text-teal-800"
      : colorTheme === "blue"
      ? "text-blue-800"
      : "text-emerald-800";

  const sortedIndianStates = [...INDIAN_STATES].sort((a, b) => a.name.localeCompare(b.name));
  const sortedAllCountries = [...Country.getAllCountries()].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      {/* Candidate Full Name */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
          Candidate Full Name <span className="text-rose-500 font-bold">*</span>
        </label>
        <input
          type="text"
          value={candidateName}
          onChange={(e) => setCandidateName(e.target.value)}
          autoComplete="off"
          disabled={disabled}
          className={`border border-slate-300 rounded-xl p-3.5 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white placeholder-slate-400 font-semibold shadow-2xs ${
            disabled ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80" : ""
          }`}
          placeholder={candidateNamePlaceholder}
          required
        />
      </div>

      {/* Candidate DOB */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
          Candidate Date of Birth <span className="text-rose-500 font-bold">*</span>
        </label>
        <div className="relative">
          <input
            type="date"
            value={candidateDob}
            onChange={(e) => setCandidateDob(e.target.value)}
            onFocus={() => {
              if (!candidateDob) {
                setCandidateDob("2000-01-01");
              }
            }}
            onClick={() => {
              if (!candidateDob) {
                setCandidateDob("2000-01-01");
              }
            }}
            disabled={disabled}
            className={`w-full border border-slate-300 rounded-xl p-3.5 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white placeholder-slate-400 font-semibold shadow-2xs ${
              disabled ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80" : ""
            }`}
            required
          />
        </div>
        {candidateDob && (() => {
          const dob = new Date(candidateDob);
          const today = new Date();
          if (isNaN(dob.getTime()) || dob > today) return null;
          let years = today.getFullYear() - dob.getFullYear();
          let months = today.getMonth() - dob.getMonth();
          if (today.getDate() < dob.getDate()) months--;
          if (months < 0) {
            years--;
            months += 12;
          }
          return (
            <p className="text-xs font-semibold text-slate-500 mt-1.5 flex items-center gap-1.5">
              <span
                className={`inline-block w-1.5 h-1.5 rounded-full ${
                  colorTheme === "rose"
                    ? "bg-rose-500"
                    : colorTheme === "indigo"
                    ? "bg-indigo-500"
                    : colorTheme === "amber"
                    ? "bg-amber-500"
                    : colorTheme === "teal"
                    ? "bg-teal-500"
                    : colorTheme === "blue"
                    ? "bg-blue-500"
                    : "bg-emerald-500"
                }`}
              />
              Age: <span className="font-bold text-slate-700">{years} year{years !== 1 ? "s" : ""}{months > 0 ? `, ${months} month${months !== 1 ? "s" : ""}` : ""}</span>
            </p>
          );
        })()}
      </div>

      {/* ID Proof Section */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            ID Proof (Optional)
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* ID Type Dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
              ID Type
            </label>
            <div className="relative">
              <select
                value={idProofType}
                onChange={(e) => {
                  setIdProofType(e.target.value);
                  if (!e.target.value) {
                    setIdProofNumber("");
                    if (setIdProofFile) setIdProofFile(null);
                    if (setIdProofFileName) setIdProofFileName("");
                  }
                }}
                disabled={disabled}
                className={`w-full border border-slate-300 rounded-xl p-3 pr-8 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white font-semibold text-sm appearance-none ${
                  disabled ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80" : "cursor-pointer"
                } ${!idProofType ? "text-slate-400" : ""}`}
              >
                <option value="">Select ID type</option>
                <option value="Driving Licence">Driving Licence</option>
                <option value="Passport">Passport</option>
                <option value="National ID">National ID / Identity Card</option>
                <option value="Voter ID">Voter ID</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* ID Number */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
              ID Number
            </label>
            <input
              type="text"
              value={idProofNumber}
              onChange={(e) => setIdProofNumber(e.target.value)}
              autoComplete="off"
              disabled={disabled || !idProofType}
              className={`border border-slate-300 rounded-xl p-3 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white placeholder-slate-400 font-semibold text-sm shadow-2xs ${
                disabled || !idProofType ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80" : ""
              }`}
              placeholder={idProofType ? `Enter ${idProofType} number` : "Select ID type first"}
            />
          </div>
        </div>

        {/* Optional Document Upload */}
        {setIdProofFile && (
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
              <span>Candidate Identity Document / Slip</span>
              <span className="text-slate-400 font-normal">(Optional, Max 2MB)</span>
            </label>
            {idProofFile ? (
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2 overflow-hidden">
                  <FileText className="w-4 h-4 text-slate-700 shrink-0" />
                  <span className="text-xs font-bold text-slate-800 truncate">{idProofFileName || "ID_Proof.pdf"}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIdProofFile(null);
                    if (setIdProofFileName) setIdProofFileName("");
                  }}
                  className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded-lg hover:bg-red-50 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <label className="border border-dashed border-slate-300 hover:border-slate-400 rounded-xl p-3 bg-slate-50/50 hover:bg-white transition-all flex items-center justify-center gap-2 cursor-pointer">
                <UploadCloud className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-bold text-slate-700">Upload ID Attachment (PDF, PNG, JPG)</span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 2 * 1024 * 1024) {
                      if (onError) onError("File size exceeds 2MB limit.");
                      return;
                    }
                    if (setIdProofFileName) setIdProofFileName(file.name);
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setIdProofFile(reader.result as string);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
            )}
          </div>
        )}
      </div>

      {/* Family Details */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Family Details
          </span>
        </div>

        {/* Father's Name & Mother's Name row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
              Father&apos;s Name <span className="text-rose-500 font-bold">*</span>
            </label>
            <input
              type="text"
              value={fatherName}
              onChange={(e) => setFatherName(e.target.value)}
              autoComplete="off"
              disabled={disabled}
              className={`border border-slate-300 rounded-xl p-3 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white placeholder-slate-400 font-semibold text-sm shadow-2xs ${
                disabled ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80" : ""
              }`}
              placeholder="Enter father's full name"
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
              Mother&apos;s Name
            </label>
            <input
              type="text"
              value={motherName}
              onChange={(e) => setMotherName(e.target.value)}
              autoComplete="off"
              disabled={disabled}
              className={`border border-slate-300 rounded-xl p-3 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white placeholder-slate-400 font-semibold text-sm shadow-2xs ${
                disabled ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80" : ""
              }`}
              placeholder="Enter mother's full name"
            />
          </div>
        </div>

        {/* Gender & Marital Status row */}
        <div className="grid grid-cols-2 gap-3">
          {/* Gender dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
              Gender
            </label>
            <div className="relative">
              <select
                value={gender}
                onChange={(e) => {
                  const val = e.target.value;
                  setGender(val);
                  if (val === "Male" || val === "Not required") {
                    setHusbandName("");
                  }
                }}
                disabled={disabled}
                className={`w-full border border-slate-300 rounded-xl p-3 pr-8 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white font-semibold text-sm appearance-none ${
                  disabled ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80" : "cursor-pointer"
                }`}
              >
                <option value="Not required">Not required</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Marital Status Toggle */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
              Marital Status
            </label>
            <div className="flex items-center gap-3 h-[46px]">
              <button
                type="button"
                onClick={() => {
                  setIsMarried(!isMarried);
                  if (isMarried) setHusbandName("");
                }}
                disabled={disabled}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-slate-400/20 ${
                  disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                } ${isMarried ? themeSwitchBg : "bg-slate-300"}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${
                    isMarried ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
              <span className={`text-xs font-semibold ${isMarried ? themeSwitchText : "text-slate-500"}`}>
                {isMarried ? "Married" : "Not Married"}
              </span>
            </div>
          </div>
        </div>

        {/* Husband's Name (conditional) */}
        {gender === "Female" && isMarried && (
          <div className="flex flex-col gap-1.5 animate-fade-in">
            <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
              Husband&apos;s Name <span className="text-rose-500 font-bold">*</span>
            </label>
            <input
              type="text"
              value={husbandName}
              onChange={(e) => setHusbandName(e.target.value)}
              autoComplete="off"
              disabled={disabled}
              className={`border border-slate-300 rounded-xl p-3 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white placeholder-slate-400 font-semibold text-sm shadow-2xs ${
                disabled ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80" : ""
              }`}
              placeholder="Enter husband's full name"
              required
            />
          </div>
        )}
      </div>

      {/* Addresses Section */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-500" />
            Addresses
          </label>
        </div>

        {addresses.map((addr, index) => {
          const effectiveCountry = addr.country || defaultCountry;
          const countryStates = getCuratedStatesForCountry(effectiveCountry, sortedIndianStates);
          const countryStateCities = getCuratedCitiesForState(effectiveCountry, addr.stateCode, districtsCache);

          return (
            <div
              key={index}
              className="border border-slate-200 rounded-2xl p-5 bg-gradient-to-br from-slate-50/70 via-white to-slate-50/20 relative group transition-all hover:border-slate-300 hover:shadow-xs shadow-2xs"
            >
              {addresses.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeAddress(index)}
                  className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                  title="Remove address"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}

              <div className="flex items-center gap-1.5 mb-3">
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider border ${
                    colorTheme === "rose"
                      ? "text-[#751C24] bg-rose-50 border-rose-200"
                      : colorTheme === "indigo"
                      ? "text-indigo-800 bg-indigo-50 border-indigo-200"
                      : colorTheme === "amber"
                      ? "text-[#78350f] bg-amber-50 border-amber-200"
                      : colorTheme === "teal"
                      ? "text-teal-800 bg-teal-50 border-teal-200"
                      : colorTheme === "blue"
                      ? "text-blue-800 bg-blue-50 border-blue-200"
                      : "text-emerald-800 bg-emerald-50 border-emerald-200"
                  }`}
                >
                  Address {index + 1}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {/* Address Line */}
                <input
                  type="text"
                  value={addr.address}
                  onChange={(e) => updateAddress(index, "address", e.target.value)}
                  disabled={disabled}
                  className={`border border-slate-300 rounded-xl p-3 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white placeholder-slate-400 font-semibold text-sm shadow-2xs ${
                    disabled ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80" : ""
                  }`}
                  placeholder="Street address (optional)"
                />

                {/* State + District/City Row */}
                <div className="grid grid-cols-2 gap-3">
                  {/* State Select */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                      State / Province <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={addr.stateCode.startsWith("Other:") ? "Other" : addr.stateCode}
                        onChange={(e) => {
                          const selectedCode = e.target.value;
                          const selectedState = countryStates.find((s) => s.code === selectedCode);

                          setAddresses((prev) =>
                            prev.map((a, i) =>
                              i === index
                                ? {
                                    ...a,
                                    state: selectedCode === "Other" ? "Other" : selectedState?.name || "",
                                    stateCode: selectedCode,
                                    city: "",
                                    districtCode: "",
                                  }
                                : a
                            )
                          );
                          if (effectiveCountry === "India" && selectedCode) {
                            fetchDistrictsForState(selectedCode);
                          }
                        }}
                        disabled={disabled || !effectiveCountry}
                        className={`w-full border border-slate-300 rounded-xl p-3 pr-8 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white font-semibold text-sm appearance-none ${
                          disabled || !effectiveCountry
                            ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80"
                            : "cursor-pointer"
                        } ${!addr.stateCode ? "text-slate-400" : ""}`}
                      >
                        <option value="">Select state / province</option>
                        {countryStates.map((state) => (
                          <option key={state.code} value={state.code}>
                            {state.name}
                          </option>
                        ))}
                        {effectiveCountry && <option value="Other">Other / Enter Manually</option>}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                    {(addr.stateCode === "Other" || addr.stateCode.startsWith("Other:")) && (
                      <input
                        type="text"
                        value={addr.stateCode.startsWith("Other:") ? addr.stateCode.substring(6) : ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setAddresses((prev) =>
                            prev.map((a, i) =>
                              i === index ? { ...a, state: val, stateCode: "Other:" + val } : a
                            )
                          );
                        }}
                        placeholder="Enter custom state/province name"
                        className={`border border-slate-300 rounded-xl p-3 mt-1.5 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white placeholder-slate-400 font-semibold text-sm shadow-2xs animate-fade-in`}
                      />
                    )}
                  </div>

                  {/* City/District Select */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      District / City <span className="text-rose-500 font-bold">*</span>
                      {effectiveCountry === "India" && addr.stateCode && districtsCache[addr.stateCode]?.loading && (
                        <span className="inline-block w-3 h-3 border-2 border-slate-600 border-t-transparent rounded-full animate-spin" />
                      )}
                    </label>

                    {countryStateCities.length > 0 ? (
                      <>
                        <div className="relative">
                          <select
                            value={addr.districtCode.startsWith("Other:") ? "Other" : addr.districtCode}
                            onChange={(e) => {
                              const selectedDistCode = e.target.value;
                              const distEntry = countryStateCities.find((d) => d.value === selectedDistCode);
                              const distName =
                                selectedDistCode === "Other" ? "Other" : distEntry?.name || selectedDistCode;

                              setAddresses((prev) =>
                                prev.map((a, i) =>
                                  i === index ? { ...a, city: distName, districtCode: selectedDistCode } : a
                                )
                              );
                            }}
                            disabled={
                              disabled ||
                              !addr.stateCode ||
                              (effectiveCountry === "India" && districtsCache[addr.stateCode]?.loading)
                            }
                            className={`w-full border border-slate-300 rounded-xl p-3 pr-8 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white font-semibold text-sm appearance-none ${
                              disabled ||
                              !addr.stateCode ||
                              (effectiveCountry === "India" && districtsCache[addr.stateCode]?.loading)
                                ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80"
                                : "cursor-pointer"
                            } ${!addr.districtCode ? "text-slate-400" : ""}`}
                          >
                            <option value="">
                              {effectiveCountry === "India" && districtsCache[addr.stateCode]?.loading
                                ? "Loading districts..."
                                : !addr.stateCode
                                ? "Select state first"
                                : "Select district / city"}
                            </option>
                            {countryStateCities.map((dist) => (
                              <option key={dist.value} value={dist.value}>
                                {dist.name}
                              </option>
                            ))}
                            {addr.stateCode && <option value="Other">Other / Enter Manually</option>}
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                            <ChevronDown className="w-4 h-4" />
                          </div>
                        </div>
                        {(addr.districtCode === "Other" || addr.districtCode.startsWith("Other:")) && (
                          <input
                            type="text"
                            value={addr.districtCode.startsWith("Other:") ? addr.districtCode.substring(6) : ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setAddresses((prev) =>
                                prev.map((a, i) =>
                                  i === index ? { ...a, city: val, districtCode: "Other:" + val } : a
                                )
                              );
                            }}
                            placeholder="Enter custom city/district name"
                            className={`border border-slate-300 rounded-xl p-3 mt-1.5 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white placeholder-slate-400 font-semibold text-sm shadow-2xs animate-fade-in`}
                          />
                        )}
                      </>
                    ) : (
                      <input
                        type="text"
                        value={addr.city}
                        onChange={(e) => {
                          const val = e.target.value;
                          setAddresses((prev) =>
                            prev.map((a, i) =>
                              i === index ? { ...a, city: val, districtCode: val } : a
                            )
                          );
                        }}
                        disabled={disabled || !addr.stateCode}
                        placeholder={!addr.stateCode ? "Select state first" : "Enter city / town / district"}
                        className={`border border-slate-300 rounded-xl p-3 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white placeholder-slate-400 font-semibold text-sm shadow-2xs ${
                          disabled || !addr.stateCode
                            ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80"
                            : ""
                        }`}
                      />
                    )}
                  </div>
                </div>

                {/* Country Select / Locked Display */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                    Country <span className="text-rose-500 font-bold">*</span>
                  </label>
                  {lockCountry ? (
                    <div className="flex items-center gap-2 border border-slate-200 rounded-xl p-3 bg-slate-50 text-sm font-semibold text-slate-700">
                      <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{addr.country || defaultCountry}</span>
                    </div>
                  ) : (
                    <div className="relative">
                      <select
                        value={addr.country || defaultCountry}
                        onChange={(e) => {
                          const selectedCountry = e.target.value;
                          setAddresses((prev) =>
                            prev.map((a, i) =>
                              i === index
                                ? {
                                    ...a,
                                    country: selectedCountry,
                                    state: "",
                                    stateCode: "",
                                    city: "",
                                    districtCode: "",
                                  }
                                : a
                            )
                          );
                        }}
                        disabled={disabled}
                        className={`w-full border border-slate-300 rounded-xl p-3 pr-8 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white font-semibold text-sm appearance-none ${
                          disabled ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80" : "cursor-pointer"
                        }`}
                      >
                        <option value="">Select country</option>
                        {sortedAllCountries.map((c) => (
                          <option key={c.isoCode} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Year Range (FROM -> TO) */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                      From Year <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={addr.fromYear}
                        onChange={(e) => {
                          const newFrom = Number(e.target.value);
                          setAddresses((prev) =>
                            prev.map((a, i) => {
                              if (i !== index) return a;
                              const maxTo = Math.min(newFrom + 2, currentYear);
                              return {
                                ...a,
                                fromYear: newFrom,
                                toYear: a.toYear > maxTo ? maxTo : a.toYear < newFrom ? newFrom : a.toYear,
                              };
                            })
                          );
                        }}
                        disabled={disabled}
                        className={`w-full border border-slate-300 rounded-xl p-3 pr-8 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white font-semibold text-sm appearance-none ${
                          disabled ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80" : "cursor-pointer"
                        }`}
                      >
                        {Array.from({ length: currentYear - 2015 + 1 }, (_, idx) => currentYear - idx).map((yr) => (
                          <option key={yr} value={yr}>
                            {yr}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                      To Year <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={addr.toYear}
                        onChange={(e) => {
                          const newTo = Number(e.target.value);
                          setAddresses((prev) =>
                            prev.map((a, i) => {
                              if (i !== index) return a;
                              const minFrom = Math.max(newTo - 2, 2015);
                              return {
                                ...a,
                                toYear: newTo,
                                fromYear: a.fromYear < minFrom ? minFrom : a.fromYear > newTo ? newTo : a.fromYear,
                              };
                            })
                          );
                        }}
                        disabled={disabled}
                        className={`w-full border border-slate-300 rounded-xl p-3 pr-8 font-body-sm text-slate-900 focus:outline-none focus:ring-2 ${themeFocusRing} transition-all bg-white font-semibold text-sm appearance-none ${
                          disabled ? "bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200 opacity-80" : "cursor-pointer"
                        }`}
                      >
                        {Array.from({ length: Math.min(3, currentYear - addr.fromYear + 1) }, (_, idx) => addr.fromYear + idx).map((yr) => (
                          <option key={yr} value={yr}>
                            {yr}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Year range hint */}
                <p className="text-[9px] text-slate-400 font-medium -mt-1">
                  Max 3-year span per address · Searching {addr.fromYear} → {addr.toYear} ({addr.toYear - addr.fromYear + 1} year{addr.toYear - addr.fromYear + 1 !== 1 ? "s" : ""})
                </p>
              </div>
            </div>
          );
        })}

        <div className="flex justify-end mt-1">
          <button
            type="button"
            onClick={addAddress}
            disabled={disabled}
            className={`px-3 py-1.5 border border-slate-300 text-xs font-bold text-slate-800 hover:text-slate-900 hover:border-slate-400 hover:bg-slate-50 rounded-lg flex items-center gap-1 transition-all shadow-2xs ${
              disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer active:scale-95"
            }`}
          >
            <Plus className="w-3.5 h-3.5 text-slate-700" />
            Add Address
          </button>
        </div>
      </div>
    </>
  );
}
