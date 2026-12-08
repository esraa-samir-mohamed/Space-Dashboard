// Variables-------------------------------------------------------------------------
var api = {
  today: "https://science.nasa.gov/wp-json/wp/v2/apod-basic?per_page=1",
  launches: "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10",
  planets: "https://solar-system-opendata-proxy.vercel.app/api/planets",
};

var nav = document.querySelector(".nav-space");

// Sections
var sections = {
  today: document.getElementById("today-in-space"),
  launches: document.getElementById("launches"),
  planets: document.getElementById("planets"),
};

// Today Elements
var todayElements = {
  parag: document.getElementById("apod-date"),
  video: document.getElementById("apod-video"),
  img: document.getElementById("apod-image"),

  // Explanation
  title: document.getElementById("apod-title"),
  explanation: document.getElementById("apod-explanation"),
  copyright: document.getElementById("apod-copyright"),
  dateInfo: document.getElementById("apod-date-info"),
  dateVideo: document.getElementById("video-date-info"),

  // Details
  imageDetails: document.getElementById("apod-image-details"),
  videoDetails: document.getElementById("apod-video-details"),
  dateInput: document.getElementById("apod-date-input"),
  loadDateBtn: document.getElementById("load-date-btn"),
  todayApodBtn: document.getElementById("today-apod-btn"),
  dateDetail: document.getElementById("apod-date-detail"),
};

// Launches Elements
var launchElements = {
  featuredStatus: document.querySelector(".featured-status"),
  featuredTitle: document.querySelector(".featured-title"),
  featuredAgency: document.querySelector(".featured-agency"),
  featuredRocket: document.querySelector(".featured-rocket"),
  featuredDays: document.querySelector(".featured-days"),
  featuredDate: document.querySelector(".featured-date"),
  featuredTime: document.querySelector(".featured-time"),
  featuredLocation: document.querySelector(".featured-location"),
  featuredCountry: document.querySelector(".featured-country"),
  featuredDescription: document.querySelector(".featured-description"),
  featuredImage: document.querySelector(".featured-image"),
  grid: document.getElementById("launches-grid"),
};

// Planets Elements
var planetElements = {
  grid: document.getElementById("planets-grid"),

  // Overview
  image: document.getElementById("planet-detail-image"),
  name: document.getElementById("planet-detail-name"),
  description: document.getElementById("planet-detail-description"),
  distance: document.getElementById("planet-distance"),
  radius: document.getElementById("planet-radius"),
  mass: document.getElementById("planet-mass"),
  density: document.getElementById("planet-density"),
  orbitalPeriod: document.getElementById("planet-orbital-period"),
  rotation: document.getElementById("planet-rotation"),
  moons: document.getElementById("planet-moons"),
  gravity: document.getElementById("planet-gravity"),

  // Discovery Info
  discoveredBy: document.getElementById("planet-discoverer"),
  discoveryDate: document.getElementById("planet-discovery-date"),
  bodyType: document.getElementById("planet-body-type"),
  volume: document.getElementById("planet-volume"),

  // Quick Facts
  facts: document.getElementById("planet-facts"),

  // Orbital Characteristics
  perihelion: document.getElementById("planet-perihelion"),
  aphelion: document.getElementById("planet-aphelion"),
  eccentricity: document.getElementById("planet-eccentricity"),
  inclination: document.getElementById("planet-inclination"),
  axialTilt: document.getElementById("planet-axial-tilt"),
  temp: document.getElementById("planet-temp"),
  escape: document.getElementById("planet-escape"),

  // Comparison Table
  comparisonTbody: document.getElementById("planet-comparison-tbody"),
};

// Data
var planetsData = [];

// Sidebar Elements
var sidebarElements = {
  toggle: document.getElementById("sidebar-toggle"),
  sidebar: document.getElementById("sidebar"),
};

// Events --------------------------------------------------------------------------

// Sidebar
sidebarElements.toggle.addEventListener("click", function () {
  sidebarElements.sidebar.classList.toggle("sidebar-open");
});

// Navigation
nav.addEventListener("click", async function (e) {
  var link = e.target.closest("a");

  if (!link) return;

  if (link.dataset.section == "today-in-space") {
    showSection(sections.today);
    activeLink(link);
    setTodayDate();
    loadToday();
  } else if (link.dataset.section == "launches") {
    showSection(sections.launches);
    activeLink(link);
    comingLunch();
  } else if (link.dataset.section == "planets") {
    showSection(sections.planets);
    activeLink(link);

    if (planetsData.length == 0) {
      await getPlanets();
    }

    if (planetsData.length > 0) {
      var firstPlanet = planetsData.find(function (planet) {
        return planet.id == "terre";
      });

      if (firstPlanet) {
        displayPlanetDetails(firstPlanet);
        displayPlanetComparison();
      }
    }
  }

  sidebarElements.sidebar.classList.remove("sidebar-open");
});

// Initial Load
window.addEventListener("load", function () {
  setTodayDate();
  loadToday();
});

// Today Events
todayElements.dateInput.addEventListener("change", function () {
  var selectedDate = new Date(todayElements.dateInput.value + "T00:00:00");

  todayElements.dateInput.parentElement.setAttribute(
    "data-date",
    selectedDate.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
  );
});

todayElements.loadDateBtn.addEventListener("click", function () {
  loadSelectedDate();
});

todayElements.todayApodBtn.addEventListener("click", function () {
  setTodayDate();
  loadToday();
});

// Planets Events
planetElements.grid.addEventListener("click", function (e) {
  var card = e.target.closest(".planet-card");

  if (card) {
    var planetId = card.getAttribute("data-planet-id");

    var selectedPlanet = planetsData.find(function (planet) {
      return planet.id == planetId;
    });

    if (selectedPlanet) {
      displayPlanetDetails(selectedPlanet);
    }
  }
});

// Functions ------------------------------------------------------------------------------------------

async function getData(url) {
  var response = await fetch(url);

  if (!response.ok) {
    throw new Error("Request failed: " + response.status);
  }

  return await response.json();
}

function showSection(section) {
  sections.today.classList.add("hidden");
  sections.launches.classList.add("hidden");
  sections.planets.classList.add("hidden");

  section.classList.remove("hidden");
}

function activeLink(link) {
  var links = document.querySelectorAll(".nav-link");

  for (var i = 0; i < links.length; i++) {
    links[i].classList.remove("bg-blue-500/10", "text-blue-400");
    links[i].classList.add("text-slate-300", "hover:bg-slate-800");
  }

  link.classList.add("bg-blue-500/10", "text-blue-400");
  link.classList.remove("text-slate-300", "hover:bg-slate-800");
}

// Today Functions
var dateSpan = document.createElement("span");
todayElements.parag.append(dateSpan);
function displayApodDate(data) {
  var formattedDate = new Date(data.date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  dateSpan.textContent = formattedDate;

  todayElements.dateDetail.innerHTML = `<i class="far fa-calendar mr-2"></i>${formattedDate}`;

  todayElements.dateInfo.textContent = formattedDate;
  todayElements.dateVideo.textContent = formattedDate;
}
function displayApodMedia(data) {
  var html = data.basic_html;
  var parser = new DOMParser();
  var doc = parser.parseFromString(html, "text/html");

  if (data.media_type == "video") {
    var source = doc.querySelector("source")?.src;

    todayElements.img.classList.add("hidden");
    todayElements.video.classList.remove("hidden");

    todayElements.imageDetails.classList.add("hidden");
    todayElements.videoDetails.classList.remove("hidden");

    todayElements.video.src = source || "";
  } else {
    var imageSource = doc.querySelector("img")?.src;

    todayElements.video.classList.add("hidden");
    todayElements.img.classList.remove("hidden");

    todayElements.videoDetails.classList.add("hidden");
    todayElements.imageDetails.classList.remove("hidden");

    todayElements.img.src = imageSource || "";
  }
}
function displayApodContent(data) {
  todayElements.title.innerHTML = data.title;
  todayElements.explanation.innerHTML = data.explanation;
  todayElements.copyright.innerHTML = data.copyright || "";
}
function dispalyToday(todayData) {
  if (!todayData || !todayData[0]) {
    throw new Error("No APOD data available.");
  }

  var data = todayData[0];

  displayApodDate(data);
  displayApodMedia(data);
  displayApodContent(data);
}
async function loadToday() {
  try {
    var data = await getData(api.today);
    dispalyToday(data);
  } catch (error) {
    console.error("Today in Space error:", error);
  }
}
function setTodayDate() {
  var currentDate = new Date();

  todayElements.dateInput.value = currentDate.toLocaleDateString("en-CA");

  todayElements.dateInput.max = todayElements.dateInput.value;

  todayElements.dateInput.parentElement.setAttribute(
    "data-date",
    currentDate.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
  );
}
function formatApiDate(date) {
  var parts = date.split("-");
  return parts[0].slice(2) + parts[1] + parts[2];
}
async function loadSelectedDate() {
  try {
    var selectedDate = todayElements.dateInput.value;

    if (!selectedDate) return;

    var apiDate = formatApiDate(selectedDate);

    var data = await getData(
      `https://science.nasa.gov/wp-json/wp/v2/apod-basic/${apiDate}`,
    );

    dispalyToday([data]);
  } catch (error) {
    console.error("Selected APOD date error:", error);
  }
}

// Launches Functions

async function comingLunch() {
  try {
    var data = await getData(api.launches);
    var launch = data.results;

    var featuredLaunch = "";
    var currentDate = new Date();

    for (var i = 0; i < launch.length; i++) {
      var launchDate = new Date(launch[i].net);

      if (launchDate >= currentDate) {
        if (featuredLaunch == "") {
          featuredLaunch = launch[i];
        } else {
          var currentFeaturedLaunchDate = new Date(featuredLaunch.net);

          if (launchDate < currentFeaturedLaunchDate) {
            featuredLaunch = launch[i];
          }
        }
      }
    }

    if (featuredLaunch) {
      displayFeaturedLaunch(featuredLaunch);
    }

    displayAllLaunches(launch);
  } catch (error) {
    console.error("Launches error:", error);
  }
}
function displayFeaturedLaunch(launch) {
  // Status
  launchElements.featuredStatus.textContent = launch.status.name;

  // Launch Name
  launchElements.featuredTitle.textContent = launch.name;

  // Agency
  launchElements.featuredAgency.textContent =
    launch.launch_service_provider.name;

  // Rocket
  launchElements.featuredRocket.textContent = launch.rocket.configuration.name;

  // Days Until Launch
  var currentDate = new Date();
  var launchDate = new Date(launch.net);
  var difference = launchDate - currentDate;
  var days = Math.ceil(difference / (1000 * 60 * 60 * 24));

  launchElements.featuredDays.textContent = days;

  // Launch Date
  launchElements.featuredDate.textContent = launchDate.toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    },
  );

  // Launch Time
  launchElements.featuredTime.textContent = launchDate.toLocaleTimeString(
    "en-US",
    {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
      timeZoneName: "short",
    },
  );

  // Location
  launchElements.featuredLocation.textContent = launch.pad.location.name;

  // Country
  launchElements.featuredCountry.textContent = launch.pad.location.country.name;

  // Description
  launchElements.featuredDescription.textContent =
    launch.mission?.description || "No mission description available.";

  // Image
  launchElements.featuredImage.src =
    launch.image?.image_url || launch.image?.thumbnail_url || "";
}
function displayAllLaunches(launch) {
  var launches = "";

  var currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  for (var i = 0; i < launch.length; i++) {
    var launchDate = new Date(launch[i].net);

    if (launchDate < currentDate) {
      continue;
    }

    // Date
    var formattedDate = launchDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });

    // Time
    var formattedTime = launchDate.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
      timeZoneName: "short",
    });

    launches += `
      <div
        class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer"
      >
        <div
          class="relative h-48 bg-slate-900/50 flex items-center justify-center"
        >
          <img
            src="${launch[i].image?.thumbnail_url || ""}"
            alt="${launch[i].name}"
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />

          <div class="absolute top-3 right-3">
            <span
              class="px-3 py-1 bg-green-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold"
            >
              ${launch[i].status?.abbrev || "Unknown"}
            </span>
          </div>
        </div>

        <div class="p-5">
          <div class="mb-3">
            <h4
              class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors"
            >
              ${launch[i].name}
            </h4>

            <p class="text-sm text-slate-400 flex items-center gap-2">
              <i class="fas fa-building text-xs"></i>
              ${launch[i].launch_service_provider?.name || "Unknown Agency"}
            </p>
          </div>

          <div class="space-y-2 mb-4">
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-calendar text-slate-500 w-4"></i>
              <span class="text-slate-300">${formattedDate}</span>
            </div>

            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-clock text-slate-500 w-4"></i>
              <span class="text-slate-300">${formattedTime}</span>
            </div>

            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-rocket text-slate-500 w-4"></i>
              <span class="text-slate-300">
                ${launch[i].rocket?.configuration?.name || "Unknown Rocket"}
              </span>
            </div>

            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
              <span class="text-slate-300 line-clamp-1">
                ${launch[i].pad?.location?.name || "Unknown Location"}
              </span>
            </div>
          </div>

          <div
            class="flex items-center gap-2 pt-4 border-t border-slate-700"
          >
            <a
              href="${launch[i].url}"
              target="_blank"
              rel="noopener noreferrer"
              class="flex-1 text-center px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold"
            >
              Details
            </a>

            <button
              class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
            >
              <i class="far fa-heart"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  launchElements.grid.innerHTML = launches;
}

// Planets Functions

async function getPlanets() {
  try {
    var data = await getData(api.planets);
    planetsData = data.bodies;
  } catch (error) {
    console.error("Planets error:", error);
  }
}
// Planet Overview
function displayPlanetOverview(planet) {
  planetElements.image.src = planet.image;
  planetElements.image.alt = planet.englishName;

  planetElements.name.textContent = planet.englishName;
  planetElements.description.textContent = planet.description;

  planetElements.distance.textContent =
    (planet.semimajorAxis / 1000000).toLocaleString() + "M km";

  planetElements.radius.textContent =
    planet.meanRadius.toLocaleString() + " km";

  var mass = (planet.mass.massValue * Math.pow(10, planet.mass.massExponent))
    .toExponential(5)
    .split("e");

  planetElements.mass.textContent =
    mass[0] + " × 10^" + Number(mass[1]) + " kg";

  planetElements.density.textContent = planet.density + " g/cm³";

  planetElements.orbitalPeriod.textContent =
    planet.sideralOrbit.toLocaleString() + " days";

  planetElements.rotation.textContent = planet.sideralRotation + " hours";

  planetElements.moons.textContent = planet.moons ? planet.moons.length : 0;

  planetElements.gravity.textContent = planet.gravity + " m/s²";
}
// Planet Discovery Information
function displayPlanetDiscovery(planet) {
  planetElements.discoveredBy.textContent =
    planet.discoveredBy || "Known since antiquity";

  planetElements.discoveryDate.textContent = planet.discoveryDate || "Ancient";

  planetElements.bodyType.textContent = planet.bodyType;

  if (planet.vol) {
    var volume = (planet.vol.volValue * Math.pow(10, planet.vol.volExponent))
      .toExponential(2)
      .split("e");

    planetElements.volume.textContent =
      volume[0] + " × 10^" + Number(volume[1]) + " km³";
  } else {
    planetElements.volume.textContent = "N/A";
  }
}
// Planet Quick Facts
function displayPlanetFacts(planet) {
  var massParts = (
    planet.mass.massValue * Math.pow(10, planet.mass.massExponent)
  )
    .toExponential(5)
    .split("e");

  var facts = [
    "Mass: " + massParts[0] + " × 10<sup>" + Number(massParts[1]) + "</sup> kg",
    "Surface gravity: " + planet.gravity + " m/s²",
    "Density: " + planet.density + " g/cm³",
    "Axial tilt: " + planet.axialTilt + "°",
  ];

  var factsHTML = "";

  for (var i = 0; i < facts.length; i++) {
    factsHTML += `
      <li class="flex items-start">
        <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
        <span class="text-slate-300">${facts[i]}</span>
      </li>
    `;
  }

  planetElements.facts.innerHTML = factsHTML;
}
// Planet Orbital Characteristics
function displayPlanetOrbit(planet) {
  planetElements.perihelion.textContent =
    (planet.perihelion / 1000000).toLocaleString() + "M km";

  planetElements.aphelion.textContent =
    (planet.aphelion / 1000000).toLocaleString() + "M km";

  planetElements.eccentricity.textContent = planet.eccentricity;

  planetElements.inclination.textContent = planet.inclination + "°";

  planetElements.axialTilt.textContent = planet.axialTilt + "°";

  planetElements.temp.textContent = planet.avgTemp + "°C";

  planetElements.escape.textContent =
    (planet.escape / 1000).toFixed(2) + " km/s";
}
// Display Selected Planet
function displayPlanetDetails(planet) {
  if (!planet) return;

  displayPlanetOverview(planet);
  displayPlanetDiscovery(planet);
  displayPlanetFacts(planet);
  displayPlanetOrbit(planet);
}
// Planet Comparison
function displayPlanetComparison() {
  var planetOrder = [
    "mercure",
    "venus",
    "terre",
    "mars",
    "jupiter",
    "saturne",
    "uranus",
    "neptune",
  ];

  var planetColors = {
    mercure: "#eab308",
    venus: "#f97316",
    terre: "#3b82f6",
    mars: "#ef4444",
    jupiter: "#fb923c",
    saturne: "#facc15",
    uranus: "#06b6d4",
    neptune: "#2563eb",
  };

  var typeColors = {
    terrestrial: "bg-orange-500/50 text-orange-200",
    "gas giant": "bg-purple-500/50 text-purple-200",
    "ice giant": "bg-cyan-500/50 text-cyan-200",
  };

  var earth = planetsData.find(function (planet) {
    return planet.id == "terre";
  });

  if (!earth) return;

  var earthMass = earth.mass.massValue * Math.pow(10, earth.mass.massExponent);

  var data = "";

  for (var i = 0; i < planetOrder.length; i++) {
    var planet = planetsData.find(function (item) {
      return item.id == planetOrder[i];
    });

    if (!planet) {
      continue;
    }

    // Distance: km to AU
    var distance = (planet.semimajorAxis / 149597870.7).toFixed(2);

    // Diameter: radius x 2
    var diameter = (planet.meanRadius * 2).toLocaleString();

    // Mass compared to Earth
    var mass = planet.mass.massValue * Math.pow(10, planet.mass.massExponent);

    var relativeMass = (mass / earthMass).toFixed(3);

    // Orbital period: days or years
    var orbitalPeriod =
      planet.sideralOrbit >= 365.25
        ? (planet.sideralOrbit / 365.25).toFixed(1) + " years"
        : planet.sideralOrbit.toFixed(0) + " days";

    // Number of moons
    var moons = planet.moons ? planet.moons.length : 0;

    // Planet type
    var type = planet.type;
    var typeClass =
      typeColors[type.toLowerCase()] || "bg-slate-500/50 text-slate-200";

    // Highlight Earth row
    var rowClass =
      planet.id == "terre"
        ? "hover:bg-slate-800/30 transition-colors bg-blue-500/5"
        : "hover:bg-slate-800/30 transition-colors";

    data += `
      <tr class="${rowClass}">
        <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">
          <div class="flex items-center space-x-2 md:space-x-3">
            <div
              class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0"
              style="background-color: ${planetColors[planet.id]}"
            ></div>
            <span class="font-semibold text-sm md:text-base whitespace-nowrap">
              ${planet.englishName}
            </span>
          </div>
        </td>

        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">
          ${distance}
        </td>

        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">
          ${diameter}
        </td>

        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">
          ${relativeMass}
        </td>

        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">
          ${orbitalPeriod}
        </td>

        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">
          ${moons}
        </td>

        <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
          <span class="px-2 py-1 rounded text-xs ${typeClass}">
            ${type}
          </span>
        </td>
      </tr>
    `;
  }

  planetElements.comparisonTbody.innerHTML = data;
}
