var apodApiKey = "DEMO_KEY";
var apodApiUrl = "https://api.nasa.gov/planetary/apod";
var launchesApiUrl = "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";
var planetsApiUrl = "https://api.le-systeme-solaire.net/rest/bodies/?filter[]=isPlanet,eq,true";
var placeholderImg = "./assets/images/placeholder.webp";
var kmPerAu = 149597870.7;
var earthMassKg = 5.97237 * Math.pow(10, 24);

var currentApod = {};
var launchesList = [];
var activeLaunchIndex = 0;
var showMoreLaunchInfo = false;
var favLaunches = [];
var remindLaunches = [];
var planetsList = [];
var currentPlanet = "";
var favPlanets = [];
var sidebarOverlay = null;

var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var shortMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

var sidebar = document.getElementById("sidebar");
var sidebarToggle = document.getElementById("sidebar-toggle");
var navLinks = document.querySelectorAll(".nav-link");
var sections = document.querySelectorAll(".app-section");
var apodDateInput = document.getElementById("apod-date-input");
var apodDateLabel = document.getElementById("apod-date-label");
var loadDateBtn = document.getElementById("load-date-btn");
var todayApodBtn = document.getElementById("today-apod-btn");
var apodFullResBtn = document.getElementById("apod-fullres-btn");
var apodSubtitle = document.getElementById("apod-date");
var apodLoading = document.getElementById("apod-loading");
var apodError = document.getElementById("apod-error");
var apodImage = document.getElementById("apod-image");
var apodTitle = document.getElementById("apod-title");
var apodDateDetail = document.getElementById("apod-date-detail");
var apodExplanation = document.getElementById("apod-explanation");
var apodCopyright = document.getElementById("apod-copyright");
var apodDateInfo = document.getElementById("apod-date-info");
var apodMediaType = document.getElementById("apod-media-type");
var featuredLaunchEl = document.getElementById("featured-launch");
var launchesGridEl = document.getElementById("launches-grid");
var launchesCountEl = document.getElementById("launches-count");
var launchesCountMobileEl = document.getElementById("launches-count-mobile");
var planetsGridEl = document.getElementById("planets-grid");
var planetFavoriteBtn = document.getElementById("planet-favorite-btn");
var planetLearnMoreBtn = document.getElementById("planet-learn-more-btn");
var planetTableBody = document.getElementById("planet-comparison-tbody");

var planetInfo = {
  mercury: { color: "#9ca3af", type: "Terrestrial", description: "Mercury is the smallest planet in the Solar System and the closest one to the Sun. It has almost no atmosphere, so its surface is covered with craters and swings between extreme heat and extreme cold." },
  venus: { color: "#f97316", type: "Terrestrial", description: "Venus is the second planet from the Sun. It is named after the Roman goddess of love and beauty. As the second-brightest natural object in the night sky after the Moon, Venus can cast shadows." },
  earth: { color: "#3b82f6", type: "Terrestrial", description: "Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 29% of Earth's surface is land consisting of continents and islands. The remaining 71% is covered with water." },
  mars: { color: "#ef4444", type: "Terrestrial", description: "Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System. Named after the Roman god of war, it is often referred to as the 'Red Planet' due to its reddish appearance." },
  jupiter: { color: "#fb923c", type: "Gas Giant", description: "Jupiter is the fifth planet from the Sun and the largest planet in the Solar System. It is a gas giant famous for the Great Red Spot, a giant storm that has been spinning for hundreds of years." },
  saturn: { color: "#facc15", type: "Gas Giant", description: "Saturn is the sixth planet from the Sun and the second-largest planet in the Solar System. It is a gas giant best known for its bright rings made of ice and rock." },
  uranus: { color: "#06b6d4", type: "Ice Giant", description: "Uranus is the seventh planet from the Sun. It has the third-largest planetary radius and fourth-largest planetary mass in the Solar System. Uranus is unique in that it rotates on its side." },
  neptune: { color: "#2563eb", type: "Ice Giant", description: "Neptune is the eighth and farthest known planet from the Sun. It is a cold, dark ice giant with a deep blue color and the fastest winds in the Solar System." }
};

var fallbackPlanets = [
  { englishName: "Mercury", semimajorAxis: 57909050, perihelion: 46001200, aphelion: 69816900, eccentricity: 0.2056, inclination: 7.0, mass: { massValue: 3.3011, massExponent: 23 }, vol: { volValue: 6.0827, volExponent: 10 }, density: 5.427, gravity: 3.7, escapeSpeed: 4250, meanRadius: 2439.7, sideralOrbit: 87.969, sideralRotation: 1407.6, axialTilt: 0.03, avgTemp: 440, moonCount: 0, discoveredBy: "", discoveryDate: "", bodyType: "Planet" },
  { englishName: "Venus", semimajorAxis: 108208000, perihelion: 107477000, aphelion: 108939000, eccentricity: 0.00678, inclination: 3.39, mass: { massValue: 4.86747, massExponent: 24 }, vol: { volValue: 9.2843, volExponent: 11 }, density: 5.243, gravity: 8.87, escapeSpeed: 10360, meanRadius: 6051.8, sideralOrbit: 224.701, sideralRotation: -5832.5, axialTilt: 177.36, avgTemp: 737, moonCount: 0, discoveredBy: "", discoveryDate: "", bodyType: "Planet" },
  { englishName: "Earth", semimajorAxis: 149598023, perihelion: 147098291, aphelion: 152098232, eccentricity: 0.01671, inclination: 0, mass: { massValue: 5.97237, massExponent: 24 }, vol: { volValue: 1.08321, volExponent: 12 }, density: 5.5136, gravity: 9.8, escapeSpeed: 11190, meanRadius: 6371, sideralOrbit: 365.256, sideralRotation: 23.9345, axialTilt: 23.44, avgTemp: 288, moonCount: 1, discoveredBy: "", discoveryDate: "", bodyType: "Planet" },
  { englishName: "Mars", semimajorAxis: 227939200, perihelion: 206650000, aphelion: 249261000, eccentricity: 0.0934, inclination: 1.85, mass: { massValue: 6.4171, massExponent: 23 }, vol: { volValue: 1.6318, volExponent: 11 }, density: 3.9341, gravity: 3.71, escapeSpeed: 5030, meanRadius: 3389.5, sideralOrbit: 686.98, sideralRotation: 24.6229, axialTilt: 25.19, avgTemp: 210, moonCount: 2, discoveredBy: "", discoveryDate: "", bodyType: "Planet" },
  { englishName: "Jupiter", semimajorAxis: 778340821, perihelion: 740595000, aphelion: 816363000, eccentricity: 0.0489, inclination: 1.304, mass: { massValue: 1.8982, massExponent: 27 }, vol: { volValue: 1.4313, volExponent: 15 }, density: 1.326, gravity: 24.79, escapeSpeed: 59500, meanRadius: 69911, sideralOrbit: 4332.589, sideralRotation: 9.925, axialTilt: 3.13, avgTemp: 165, moonCount: 115, discoveredBy: "", discoveryDate: "", bodyType: "Planet" },
  { englishName: "Saturn", semimajorAxis: 1426725413, perihelion: 1357554000, aphelion: 1506527000, eccentricity: 0.0565, inclination: 2.485, mass: { massValue: 5.6834, massExponent: 26 }, vol: { volValue: 8.2713, volExponent: 14 }, density: 0.687, gravity: 10.44, escapeSpeed: 35500, meanRadius: 58232, sideralOrbit: 10759.22, sideralRotation: 10.656, axialTilt: 26.73, avgTemp: 134, moonCount: 293, discoveredBy: "", discoveryDate: "", bodyType: "Planet" },
  { englishName: "Uranus", semimajorAxis: 2870658186, perihelion: 2732696000, aphelion: 3001390000, eccentricity: 0.0457, inclination: 0.772, mass: { massValue: 8.681, massExponent: 25 }, vol: { volValue: 6.833, volExponent: 13 }, density: 1.27, gravity: 8.87, escapeSpeed: 21300, meanRadius: 25362, sideralOrbit: 30685.4, sideralRotation: -17.24, axialTilt: 97.77, avgTemp: 76, moonCount: 29, discoveredBy: "William Herschel", discoveryDate: "13/03/1781", bodyType: "Planet" },
  { englishName: "Neptune", semimajorAxis: 4498396441, perihelion: 4459631496, aphelion: 4553946490, eccentricity: 0.0113, inclination: 1.77, mass: { massValue: 1.02413, massExponent: 26 }, vol: { volValue: 6.254, volExponent: 13 }, density: 1.638, gravity: 11.15, escapeSpeed: 23500, meanRadius: 24622, sideralOrbit: 60189, sideralRotation: 16.11, axialTilt: 28.32, avgTemp: 72, moonCount: 16, discoveredBy: "Urbain Le Verrier, Johann Gottfried Galle", discoveryDate: "23/09/1846", bodyType: "Planet" }
];

function padZero(num) {
  if (num < 10) {
    return "0" + num;
  }
  return String(num);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toggleArrayItem(arr, val) {
  var idx = arr.indexOf(val);
  if (idx === -1) {
    arr.push(val);
  } else {
    arr.splice(idx, 1);
  }
}

function renderHeart(active) {
  if (active) {
    return '<i class="fas fa-heart text-red-400"></i>';
  }
  return '<i class="far fa-heart"></i>';
}

function renderBell(active) {
  if (active) {
    return '<i class="fas fa-bell text-yellow-400"></i>';
  }
  return '<i class="fas fa-bell"></i>';
}

function getTodayDate() {
  var d = new Date();
  return d.getFullYear() + "-" + padZero(d.getMonth() + 1) + "-" + padZero(d.getDate());
}

function makeShortDate(dateStr) {
  var parts = dateStr.split("-");
  var m = Number(parts[1]) - 1;
  return shortMonths[m] + " " + Number(parts[2]) + ", " + parts[0];
}

function makeLongDate(dateStr) {
  var parts = dateStr.split("-");
  var m = Number(parts[1]) - 1;
  return months[m] + " " + Number(parts[2]) + ", " + parts[0];
}

function openMenu() {
  sidebar.classList.add("sidebar-open");
  sidebarOverlay = document.createElement("div");
  sidebarOverlay.className = "sidebar-overlay";
  sidebarOverlay.addEventListener("click", closeMenu);
  document.body.appendChild(sidebarOverlay);
}

function closeMenu() {
  sidebar.classList.remove("sidebar-open");
  if (sidebarOverlay !== null) {
    document.body.removeChild(sidebarOverlay);
    sidebarOverlay = null;
  }
}

function switchTab(sectionId) {
  for (var i = 0; i < sections.length; i++) {
    if (sections[i].id === sectionId) {
      sections[i].classList.remove("hidden");
    } else {
      sections[i].classList.add("hidden");
    }
  }
  for (var j = 0; j < navLinks.length; j++) {
    if (navLinks[j].getAttribute("data-section") === sectionId) {
      navLinks[j].classList.remove("text-slate-300");
      navLinks[j].classList.remove("hover:bg-slate-800");
      navLinks[j].classList.add("bg-blue-500/10");
      navLinks[j].classList.add("text-blue-400");
    } else {
      navLinks[j].classList.remove("bg-blue-500/10");
      navLinks[j].classList.remove("text-blue-400");
      navLinks[j].classList.add("text-slate-300");
      navLinks[j].classList.add("hover:bg-slate-800");
    }
  }
  window.scrollTo(0, 0);
  closeMenu();
}

function setApodDateText(dateStr) {
  apodDateLabel.textContent = makeShortDate(dateStr);
}

function showApodLoadingState() {
  apodLoading.classList.remove("hidden");
  apodError.classList.add("hidden");
  apodImage.classList.add("hidden");
  apodSubtitle.textContent = "Astronomy Picture of the Day - Loading...";
  apodTitle.textContent = "Loading...";
  apodDateDetail.innerHTML = '<i class="far fa-calendar mr-2"></i>Loading...';
  apodExplanation.textContent = "Loading description...";
  apodCopyright.textContent = "";
  apodDateInfo.textContent = "Loading...";
  apodMediaType.textContent = "Image";
}

function showApodErrorState() {
  currentApod = {};
  apodLoading.classList.add("hidden");
  apodImage.classList.add("hidden");
  apodError.classList.remove("hidden");
  apodSubtitle.textContent = "Astronomy Picture of the Day";
  apodTitle.textContent = "Failed to load";
  apodDateDetail.innerHTML = '<i class="far fa-calendar mr-2"></i>N/A';
  apodExplanation.textContent = "Something went wrong while loading the picture. Please try another date or try again later.";
  apodCopyright.textContent = "";
  apodDateInfo.textContent = "N/A";
}

function renderApodData(data) {
  var imgSrc = data.url;
  if (data.media_type === "video") {
    if (data.thumbnail_url) {
      imgSrc = data.thumbnail_url;
    } else {
      imgSrc = placeholderImg;
    }
  }
  apodImage.onload = function () {
    apodLoading.classList.add("hidden");
    apodError.classList.add("hidden");
    apodImage.classList.remove("hidden");
  };
  apodImage.onerror = function () {
    showApodErrorState();
  };
  apodImage.src = imgSrc;
  apodImage.alt = data.title;
  apodSubtitle.textContent = "Astronomy Picture of the Day - " + makeLongDate(data.date);
  apodTitle.textContent = data.title;
  apodDateDetail.innerHTML = '<i class="far fa-calendar mr-2"></i>' + escapeHtml(data.date);
  apodExplanation.textContent = data.explanation;
  if (data.copyright) {
    apodCopyright.textContent = "\u00A9 " + data.copyright.trim();
  } else {
    apodCopyright.textContent = "Public Domain";
  }
  apodDateInfo.textContent = data.date;
  if (data.media_type === "video") {
    apodMediaType.textContent = "Video";
  } else {
    apodMediaType.textContent = "Image";
  }
  apodDateInput.value = data.date;
  setApodDateText(data.date);
}

function fetchApod(dateVal) {
  showApodLoadingState();
  var fullUrl = apodApiUrl + "?api_key=" + apodApiKey + "&thumbs=true";
  if (dateVal !== "") {
    fullUrl = fullUrl + "&date=" + dateVal;
  }
  var xhr = new XMLHttpRequest();
  xhr.open("GET", fullUrl);
  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4) {
      if (xhr.status === 200) {
        currentApod = JSON.parse(xhr.responseText);
        renderApodData(currentApod);
      } else {
        showApodErrorState();
      }
    }
  };
  xhr.send();
}

function formatLaunchShort(netDate) {
  if (!netDate) {
    return "TBD";
  }
  var d = new Date(netDate);
  return shortMonths[d.getUTCMonth()] + " " + d.getUTCDate() + ", " + d.getUTCFullYear();
}

function formatLaunchLong(netDate) {
  if (!netDate) {
    return "TBD";
  }
  var d = new Date(netDate);
  return daysOfWeek[d.getUTCDay()] + ", " + months[d.getUTCMonth()] + " " + d.getUTCDate() + ", " + d.getUTCFullYear();
}

function formatLaunchClock(netDate) {
  if (!netDate) {
    return "TBD";
  }
  var d = new Date(netDate);
  var hrs = d.getUTCHours();
  var ampm = "AM";
  if (hrs >= 12) {
    ampm = "PM";
  }
  var hrs12 = hrs % 12;
  if (hrs12 === 0) {
    hrs12 = 12;
  }
  return padZero(hrs12) + ":" + padZero(d.getUTCMinutes()) + " " + ampm + " UTC";
}

function calcDaysLeft(netDate) {
  if (!netDate) {
    return 0;
  }
  var diff = new Date(netDate) - new Date();
  var days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days < 0) {
    days = 0;
  }
  return days;
}

function extractLaunchImg(item) {
  if (item.image === null || item.image === undefined) {
    return "";
  }
  if (typeof item.image === "string") {
    return item.image;
  }
  if (item.image.image_url) {
    return item.image.image_url;
  }
  return "";
}

function extractProvider(item) {
  if (item.launch_service_provider && item.launch_service_provider.name) {
    return item.launch_service_provider.name;
  }
  return "Unknown";
}

function extractRocket(item) {
  if (item.rocket && item.rocket.configuration && item.rocket.configuration.name) {
    return item.rocket.configuration.name;
  }
  return "Unknown";
}

function extractLocation(item) {
  if (item.pad && item.pad.location && item.pad.location.name) {
    return item.pad.location.name;
  }
  return "Unknown";
}

function extractCountry(item) {
  if (item.pad && item.pad.country && item.pad.country.name) {
    return item.pad.country.name;
  }
  if (item.pad && item.pad.location && item.pad.location.country && item.pad.location.country.name) {
    return item.pad.location.country.name;
  }
  if (item.pad && item.pad.country_code) {
    return item.pad.country_code;
  }
  return "Unknown";
}

function extractPad(item) {
  if (item.pad && item.pad.name) {
    return item.pad.name;
  }
  return "Unknown";
}

function extractStatusShort(item) {
  if (item.status && item.status.abbrev) {
    return item.status.abbrev;
  }
  if (item.status && item.status.name) {
    return item.status.name;
  }
  return "N/A";
}

function extractStatusLong(item) {
  if (item.status && item.status.name) {
    return item.status.name;
  }
  return "Unknown";
}

function extractMissionDesc(item) {
  if (item.mission && item.mission.description) {
    return item.mission.description;
  }
  return "No description is available for this launch yet.";
}

function extractMissionType(item) {
  if (item.mission && item.mission.type) {
    return item.mission.type;
  }
  return "Unknown";
}

function extractOrbit(item) {
  if (item.mission && item.mission.orbit && item.mission.orbit.name) {
    return item.mission.orbit.name;
  }
  return "Unknown";
}

function featuredBadgeClass(st) {
  switch (st) {
    case "Go":
      return "bg-green-500/20 text-green-400";
    case "TBC":
      return "bg-yellow-500/20 text-yellow-400";
    case "TBD":
      return "bg-blue-500/20 text-blue-400";
    default:
      return "bg-slate-700 text-slate-300";
  }
}

function cardBadgeClass(st) {
  switch (st) {
    case "Go":
      return "bg-green-500/90 text-white";
    case "TBC":
      return "bg-yellow-500/90 text-white";
    case "TBD":
      return "bg-blue-500/90 text-white";
    default:
      return "bg-slate-700 text-white";
  }
}

function makeDetailBox(icon, title, val, valStyle) {
  var box = "";
  box += '<div class="bg-slate-900/50 rounded-xl p-4">';
  box += '<p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="' + icon + '"></i>' + title + "</p>";
  box += '<p class="' + valStyle + '">' + escapeHtml(val) + "</p>";
  box += "</div>";
  return box;
}

function makeFeaturedHtml(launch) {
  var statusCode = extractStatusShort(launch);
  var imgUrl = extractLaunchImg(launch);
  var isFav = favLaunches.indexOf(launch.id) !== -1;
  var isRem = remindLaunches.indexOf(launch.id) !== -1;
  var btnLabel = "View Full Details";
  if (showMoreLaunchInfo) {
    btnLabel = "Hide Details";
  }
  var out = "";
  out += '<div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">';
  out += '<div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>';
  out += '<div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">';
  out += '<div class="flex flex-col justify-between">';
  out += "<div>";
  out += '<div class="flex items-center gap-3 mb-4">';
  out += '<span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2"><i class="fas fa-star"></i>Featured Launch</span>';
  out += '<span class="px-4 py-1.5 ' + featuredBadgeClass(statusCode) + ' rounded-full text-sm font-semibold">' + escapeHtml(statusCode) + "</span>";
  out += "</div>";
  out += '<h3 class="text-3xl font-bold mb-3 leading-tight">' + escapeHtml(launch.name) + "</h3>";
  out += '<div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">';
  out += '<div class="flex items-center gap-2"><i class="fas fa-building"></i><span>' + escapeHtml(extractProvider(launch)) + "</span></div>";
  out += '<div class="flex items-center gap-2"><i class="fas fa-rocket"></i><span>' + escapeHtml(extractRocket(launch)) + "</span></div>";
  out += "</div>";
  out += '<div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">';
  out += '<i class="fas fa-clock text-2xl text-blue-400"></i>';
  out += "<div>";
  out += '<p class="text-2xl font-bold text-blue-400">' + calcDaysLeft(launch.net) + "</p>";
  out += '<p class="text-xs text-slate-400">Days Until Launch</p>';
  out += "</div>";
  out += "</div>";
  out += '<div class="grid xl:grid-cols-2 gap-4 mb-6">';
  out += makeDetailBox("fas fa-calendar", "Launch Date", formatLaunchLong(launch.net), "font-semibold");
  out += makeDetailBox("fas fa-clock", "Launch Time", formatLaunchClock(launch.net), "font-semibold");
  out += makeDetailBox("fas fa-map-marker-alt", "Location", extractLocation(launch), "font-semibold text-sm");
  out += makeDetailBox("fas fa-globe", "Country", extractCountry(launch), "font-semibold");
  out += "</div>";
  if (showMoreLaunchInfo) {
    out += '<div class="grid xl:grid-cols-2 gap-4 mb-6">';
    out += makeDetailBox("fas fa-bullseye", "Mission Type", extractMissionType(launch), "font-semibold text-sm");
    out += makeDetailBox("fas fa-satellite", "Target Orbit", extractOrbit(launch), "font-semibold text-sm");
    out += makeDetailBox("fas fa-map-marker-alt", "Launch Pad", extractPad(launch), "font-semibold text-sm");
    out += makeDetailBox("fas fa-info-circle", "Status", extractStatusLong(launch), "font-semibold text-sm");
    out += "</div>";
  }
  out += '<p class="text-slate-300 leading-relaxed mb-6">' + escapeHtml(extractMissionDesc(launch)) + "</p>";
  out += "</div>";
  out += '<div class="flex flex-col md:flex-row gap-3">';
  out += '<button data-action="toggle-details" class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2"><i class="fas fa-info-circle"></i>' + btnLabel + "</button>";
  out += '<div class="icons self-end md:self-center">';
  out += '<button data-action="favorite" data-id="' + launch.id + '" class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">' + renderHeart(isFav) + "</button> ";
  out += '<button data-action="reminder" data-id="' + launch.id + '" class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">' + renderBell(isRem) + "</button>";
  out += "</div>";
  out += "</div>";
  out += "</div>";
  out += '<div class="relative">';
  out += '<div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50">';
  if (imgUrl !== "") {
    out += '<img class="absolute inset-0 w-full h-full object-cover" src="' + escapeHtml(imgUrl) + '" alt="' + escapeHtml(launch.name) + '" />';
  } else {
    out += '<div class="flex items-center justify-center h-full min-h-[400px] bg-slate-800"><i class="fas fa-rocket text-9xl text-slate-700/50"></i></div>';
  }
  out += '<div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>';
  out += "</div>";
  out += "</div>";
  out += "</div>";
  out += "</div>";
  return out;
}

function makeLaunchCardHtml(launch, idx) {
  var statusCode = extractStatusShort(launch);
  var imgUrl = extractLaunchImg(launch);
  var isFav = favLaunches.indexOf(launch.id) !== -1;
  var out = "";
  out += '<div data-index="' + idx + '" class="launch-card bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">';
  out += '<div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">';
  if (imgUrl !== "") {
    out += '<img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="' + escapeHtml(imgUrl) + '" alt="' + escapeHtml(launch.name) + '" />';
  } else {
    out += '<i class="fas fa-rocket text-5xl text-slate-700"></i>';
  }
  out += '<div class="absolute top-3 right-3"><span class="px-3 py-1 ' + cardBadgeClass(statusCode) + ' backdrop-blur-sm rounded-full text-xs font-semibold">' + escapeHtml(statusCode) + "</span></div>";
  out += "</div>";
  out += '<div class="p-5">';
  out += '<div class="mb-3">';
  out += '<h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">' + escapeHtml(launch.name) + "</h4>";
  out += '<p class="text-sm text-slate-400 flex items-center gap-2"><i class="fas fa-building text-xs"></i>' + escapeHtml(extractProvider(launch)) + "</p>";
  out += "</div>";
  out += '<div class="space-y-2 mb-4">';
  out += '<div class="flex items-center gap-2 text-sm"><i class="fas fa-calendar text-slate-500 w-4"></i><span class="text-slate-300">' + formatLaunchShort(launch.net) + "</span></div>";
  out += '<div class="flex items-center gap-2 text-sm"><i class="fas fa-clock text-slate-500 w-4"></i><span class="text-slate-300">' + formatLaunchClock(launch.net) + "</span></div>";
  out += '<div class="flex items-center gap-2 text-sm"><i class="fas fa-rocket text-slate-500 w-4"></i><span class="text-slate-300">' + escapeHtml(extractRocket(launch)) + "</span></div>";
  out += '<div class="flex items-center gap-2 text-sm"><i class="fas fa-map-marker-alt text-slate-500 w-4"></i><span class="text-slate-300 line-clamp-1">' + escapeHtml(extractLocation(launch)) + "</span></div>";
  out += "</div>";
  out += '<div class="flex items-center gap-2 pt-4 border-t border-slate-700">';
  out += '<button data-action="details" data-index="' + idx + '" class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">Details</button>';
  out += '<button data-action="favorite" data-id="' + launch.id + '" class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">' + renderHeart(isFav) + "</button>";
  out += "</div>";
  out += "</div>";
  out += "</div>";
  return out;
}

function renderLaunchesList() {
  if (launchesList.length === 0) {
    featuredLaunchEl.innerHTML = '<p class="text-slate-400">No upcoming launches found.</p>';
    launchesGridEl.innerHTML = "";
    return;
  }
  featuredLaunchEl.innerHTML = makeFeaturedHtml(launchesList[activeLaunchIndex]);
  var htmlCards = "";
  for (var i = 0; i < launchesList.length; i++) {
    if (i !== activeLaunchIndex) {
      htmlCards += makeLaunchCardHtml(launchesList[i], i);
    }
  }
  launchesGridEl.innerHTML = htmlCards;
}

function refreshLaunchesCounter() {
  launchesCountEl.textContent = launchesList.length + " Launches";
  launchesCountMobileEl.textContent = launchesList.length;
}

function showLaunchesLoadingState() {
  featuredLaunchEl.innerHTML = '<div class="text-center py-12"><i class="fas fa-spinner fa-spin text-4xl text-blue-400 mb-4"></i><p class="text-slate-400">Loading launches...</p></div>';
  launchesGridEl.innerHTML = "";
}

function showLaunchesErrorState() {
  featuredLaunchEl.innerHTML = '<div class="text-center py-12"><i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i><p class="text-slate-300">Failed to load launches</p><p class="text-xs text-slate-500 mt-2">Please try again later</p></div>';
  launchesGridEl.innerHTML = "";
}

function pickLaunch(idx) {
  activeLaunchIndex = idx;
  showMoreLaunchInfo = false;
  renderLaunchesList();
  window.scrollTo(0, 0);
}

function onLaunchContainerClick(e) {
  var btn = e.target.closest("button");
  if (btn !== null) {
    var act = btn.getAttribute("data-action");
    var id = btn.getAttribute("data-id");
    switch (act) {
      case "favorite":
        toggleArrayItem(favLaunches, id);
        btn.innerHTML = renderHeart(favLaunches.indexOf(id) !== -1);
        break;
      case "reminder":
        toggleArrayItem(remindLaunches, id);
        btn.innerHTML = renderBell(remindLaunches.indexOf(id) !== -1);
        break;
      case "details":
        pickLaunch(Number(btn.getAttribute("data-index")));
        break;
      case "toggle-details":
        showMoreLaunchInfo = !showMoreLaunchInfo;
        renderLaunchesList();
        break;
    }
    return;
  }
  var card = e.target.closest(".launch-card");
  if (card !== null) {
    pickLaunch(Number(card.getAttribute("data-index")));
  }
}

function fetchLaunches() {
  showLaunchesLoadingState();
  var xhr = new XMLHttpRequest();
  xhr.open("GET", launchesApiUrl);
  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4) {
      if (xhr.status === 200) {
        var res = JSON.parse(xhr.responseText);
        launchesList = res.results;
        activeLaunchIndex = 0;
        refreshLaunchesCounter();
        renderLaunchesList();
      } else {
        showLaunchesErrorState();
      }
    }
  };
  xhr.send();
}

function getPlanetSlug(p) {
  return p.englishName.toLowerCase();
}

function getMoonsTotal(p) {
  if (p.moonCount !== undefined) {
    return p.moonCount;
  }
  if (p.moons === null || p.moons === undefined) {
    return 0;
  }
  return p.moons.length;
}

function getAuDistance(p) {
  return (p.semimajorAxis / kmPerAu).toFixed(2);
}

function getEarthMassRatio(p) {
  if (!p.mass) {
    return "N/A";
  }
  var kg = p.mass.massValue * Math.pow(10, p.mass.massExponent);
  return (kg / earthMassKg).toFixed(3);
}

function formatPlanetMass(p) {
  if (!p.mass) {
    return "N/A";
  }
  return p.mass.massValue + " \u00D7 10^" + p.mass.massExponent + " kg";
}

function formatPlanetVolume(p) {
  if (!p.vol) {
    return "N/A";
  }
  return p.vol.volValue + " \u00D7 10<sup>" + p.vol.volExponent + "</sup> km\u00B3";
}

function formatYearLength(days) {
  if (days < 365) {
    return Math.round(days) + " days";
  }
  return (days / 365.25).toFixed(1) + " years";
}

function planetTypeStyle(t) {
  switch (t) {
    case "Gas Giant":
      return "background-color: rgba(168, 85, 247, 0.5); color: #e9d5ff";
    case "Ice Giant":
      return "background-color: rgba(59, 130, 246, 0.5); color: #bfdbfe";
    default:
      return "background-color: rgba(249, 115, 22, 0.5); color: #fed7aa";
  }
}

function bindPlanetCardEvents(cardEl) {
  var slug = cardEl.getAttribute("data-planet-id");
  var col = planetInfo[slug].color;
  cardEl.addEventListener("mouseenter", function () {
    cardEl.style.borderColor = col + "80";
  });
  cardEl.addEventListener("mouseleave", function () {
    cardEl.style.borderColor = "#334155";
  });
  cardEl.addEventListener("click", function () {
    displayPlanetDetails(slug);
  });
}

function renderPlanetCards() {
  var cardsHtml = "";
  for (var i = 0; i < planetsList.length; i++) {
    var slug = getPlanetSlug(planetsList[i]);
    var col = planetInfo[slug].color;
    cardsHtml += '<div class="planet-card bg-slate-800/50 border border-slate-700 rounded-2xl p-4 transition-all cursor-pointer group" data-planet-id="' + slug + '" style="--planet-color: ' + col + '">';
    cardsHtml += '<div class="relative mb-3 h-24 flex items-center justify-center"><img class="w-20 h-20 object-contain group-hover:scale-110 transition-transform" src="./assets/images/' + slug + '.png" alt="' + escapeHtml(planetsList[i].englishName) + '" /></div>';
    cardsHtml += '<h4 class="font-semibold text-center text-sm">' + escapeHtml(planetsList[i].englishName) + "</h4>";
    cardsHtml += '<p class="text-xs text-slate-400 text-center">' + getAuDistance(planetsList[i]) + " AU</p>";
    cardsHtml += "</div>";
  }
  planetsGridEl.innerHTML = cardsHtml;
  var allCards = planetsGridEl.querySelectorAll(".planet-card");
  for (var j = 0; j < allCards.length; j++) {
    bindPlanetCardEvents(allCards[j]);
  }
}

function renderPlanetTable() {
  var rowsHtml = "";
  for (var i = 0; i < planetsList.length; i++) {
    var p = planetsList[i];
    var slug = getPlanetSlug(p);
    var info = planetInfo[slug];
    var tdStyle = "px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap";
    var trStyle = "hover:bg-slate-800/30 transition-colors";
    if (slug === "earth") {
      trStyle += " bg-blue-500/5";
    }
    rowsHtml += '<tr class="' + trStyle + '">';
    rowsHtml += '<td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10"><div class="flex items-center space-x-2 md:space-x-3"><div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color: ' + info.color + '"></div><span class="font-semibold text-sm md:text-base whitespace-nowrap">' + escapeHtml(p.englishName) + "</span></div></td>";
    rowsHtml += '<td class="' + tdStyle + '">' + getAuDistance(p) + "</td>";
    rowsHtml += '<td class="' + tdStyle + '">' + Math.round(p.meanRadius * 2).toLocaleString("en-US") + "</td>";
    rowsHtml += '<td class="' + tdStyle + '">' + getEarthMassRatio(p) + "</td>";
    rowsHtml += '<td class="' + tdStyle + '">' + formatYearLength(p.sideralOrbit) + "</td>";
    rowsHtml += '<td class="' + tdStyle + '">' + getMoonsTotal(p) + "</td>";
    rowsHtml += '<td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap"><span class="px-2 py-1 rounded text-xs" style="' + planetTypeStyle(info.type) + '">' + info.type + "</span></td>";
    rowsHtml += "</tr>";
  }
  planetTableBody.innerHTML = rowsHtml;
}

function makeFactItem(txt) {
  return '<li class="flex items-start"><i class="fas fa-check text-green-400 mt-1 mr-2"></i><span class="text-slate-300">' + txt + "</span></li>";
}

function displayPlanetDetails(slug) {
  var target = null;
  for (var i = 0; i < planetsList.length; i++) {
    if (getPlanetSlug(planetsList[i]) === slug) {
      target = planetsList[i];
    }
  }
  if (target === null) {
    return;
  }
  currentPlanet = slug;
  var whoFound = "Known since antiquity";
  if (target.discoveredBy) {
    whoFound = target.discoveredBy;
  }
  var whenFound = "Ancient times";
  if (target.discoveryDate) {
    whenFound = target.discoveryDate;
  }
  var tempC = Math.round(target.avgTemp - 273.15);
  document.getElementById("planet-detail-image").src = "./assets/images/" + slug + ".png";
  document.getElementById("planet-detail-image").alt = target.englishName;
  document.getElementById("planet-detail-name").textContent = target.englishName;
  document.getElementById("planet-detail-description").textContent = planetInfo[slug].description;
  document.getElementById("planet-distance").textContent = (target.semimajorAxis / 1000000).toFixed(1) + "M km";
  document.getElementById("planet-radius").textContent = Math.round(target.meanRadius) + " km";
  document.getElementById("planet-mass").textContent = formatPlanetMass(target);
  document.getElementById("planet-density").textContent = target.density.toFixed(2) + " g/cm\u00B3";
  document.getElementById("planet-orbital-period").textContent = target.sideralOrbit.toFixed(2) + " days";
  document.getElementById("planet-rotation").textContent = target.sideralRotation.toFixed(2) + " hours";
  document.getElementById("planet-moons").textContent = getMoonsTotal(target);
  document.getElementById("planet-gravity").textContent = target.gravity + " m/s\u00B2";
  document.getElementById("planet-discoverer").textContent = whoFound;
  document.getElementById("planet-discovery-date").textContent = whenFound;
  document.getElementById("planet-body-type").textContent = target.bodyType;
  document.getElementById("planet-volume").innerHTML = formatPlanetVolume(target);
  document.getElementById("planet-facts").innerHTML =
    makeFactItem("Mass: " + formatPlanetMass(target)) +
    makeFactItem("Surface gravity: " + target.gravity + " m/s\u00B2") +
    makeFactItem("Density: " + target.density + " g/cm\u00B3") +
    makeFactItem("Axial tilt: " + target.axialTilt + "\u00B0");
  document.getElementById("planet-perihelion").textContent = (target.perihelion / 1000000).toFixed(1) + "M km";
  document.getElementById("planet-aphelion").textContent = (target.aphelion / 1000000).toFixed(1) + "M km";
  document.getElementById("planet-eccentricity").textContent = target.eccentricity.toFixed(5);
  document.getElementById("planet-inclination").textContent = target.inclination.toFixed(2) + "\u00B0";
  document.getElementById("planet-axial-tilt").textContent = target.axialTilt + "\u00B0";
  document.getElementById("planet-temp").textContent = tempC + "\u00B0C";
  document.getElementById("planet-escape").textContent = (target.escapeSpeed / 1000).toFixed(2) + " km/s";
  planetFavoriteBtn.innerHTML = renderHeart(favPlanets.indexOf(slug) !== -1);
}

function renderPlanetsSection() {
  renderPlanetCards();
  renderPlanetTable();
  displayPlanetDetails(getPlanetSlug(planetsList[0]));
}

function loadBackupPlanets() {
  planetsList = fallbackPlanets;
  renderPlanetsSection();
}

function fetchPlanets() {
  var xhr = new XMLHttpRequest();
  xhr.open("GET", planetsApiUrl);
  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4) {
      if (xhr.status === 200) {
        var res = JSON.parse(xhr.responseText);
        if (res.bodies && res.bodies.length > 0) {
          planetsList = res.bodies;
          renderPlanetsSection();
        } else {
          loadBackupPlanets();
        }
      } else {
        loadBackupPlanets();
      }
    }
  };
  xhr.send();
}

for (var i = 0; i < navLinks.length; i++) {
  navLinks[i].addEventListener("click", function (event) {
    event.preventDefault();
    switchTab(this.getAttribute("data-section"));
  });
}

sidebarToggle.addEventListener("click", function () {
  if (sidebar.classList.contains("sidebar-open")) {
    closeMenu();
  } else {
    openMenu();
  }
});

apodDateInput.addEventListener("change", function () {
  if (apodDateInput.value !== "") {
    setApodDateText(apodDateInput.value);
  }
});

loadDateBtn.addEventListener("click", function () {
  fetchApod(apodDateInput.value);
});

todayApodBtn.addEventListener("click", function () {
  fetchApod("");
});

apodFullResBtn.addEventListener("click", function () {
  var urlToOpen = currentApod.hdurl;
  if (!urlToOpen) {
    urlToOpen = currentApod.url;
  }
  if (urlToOpen) {
    window.open(urlToOpen, "_blank");
  }
});

featuredLaunchEl.addEventListener("click", onLaunchContainerClick);
launchesGridEl.addEventListener("click", onLaunchContainerClick);

planetFavoriteBtn.addEventListener("click", function () {
  if (currentPlanet === "") {
    return;
  }
  toggleArrayItem(favPlanets, currentPlanet);
  planetFavoriteBtn.innerHTML = renderHeart(favPlanets.indexOf(currentPlanet) !== -1);
});

planetLearnMoreBtn.addEventListener("click", function () {
  if (currentPlanet === "") {
    return;
  }
  var titleCase = currentPlanet.charAt(0).toUpperCase() + currentPlanet.slice(1);
  window.open("https://en.wikipedia.org/wiki/" + titleCase, "_blank");
});

apodDateInput.max = getTodayDate();
apodDateInput.value = getTodayDate();
setApodDateText(apodDateInput.value);

fetchApod("");
fetchLaunches();
fetchPlanets();