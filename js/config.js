/**
 * PROJECT CONFIGURATION
 * =====================
 * Copy this file for each new development project and update the values below.
 * This is the only file you need to edit per project (plus uploading renders).
 */

const PROJECT_CONFIG = {

  // ── IDENTITY ─────────────────────────────────────────────
  // Short name shown in navbar logo (keep it brief, e.g. "DA 24/001")
  projectName: "ENGAGE",

  // Full name shown in browser tab and descriptions
  projectTitle: "Community Engagement Portal",

  // Subtitle under logo (e.g. council name or project name)
  projectSubtitle: "Community Portal",


  // ── APPLICATION DETAILS ───────────────────────────────────
  projectAddress: "123 Example Street, Sydney NSW 2000",
  daNumber: "DA/2024/001",
  consentAuthority: "City of Sydney Council",
  applicationType: "Development Application",

  // Display date for the consultation period end
  consultationEndDate: "30 April 2025",

  // Set to false to hide the "CONSULTATION OPEN" badge in the navbar
  consultationOpen: true,


  // ── MAP SETTINGS ──────────────────────────────────────────
  // Get your free token at https://account.mapbox.com/
  mapboxToken: "YOUR_MAPBOX_TOKEN_HERE",

  // Coordinates of the development site [longitude, latitude]
  mapCenter: [151.2093, -33.8688],

  // Zoom level (15–17 works well for a single DA site)
  mapZoom: 16,

  // Mapbox style — dark-v11 matches the MOSAIC aesthetic
  mapStyle: "mapbox://styles/mapbox/dark-v11",

  // Optional: highlight the site boundary on the map.
  // Paste a GeoJSON Polygon/MultiPolygon here, or leave as null.
  // Example:
  // siteBoundary: {
  //   type: "Feature",
  //   geometry: {
  //     type: "Polygon",
  //     coordinates: [[[151.208, -33.869], [151.210, -33.869],
  //                    [151.210, -33.870], [151.208, -33.870],
  //                    [151.208, -33.869]]]
  //   }
  // },
  siteBoundary: null,


  // ── 3D RENDERS ────────────────────────────────────────────
  // Add entries for each uploaded render image.
  // Place images in the /renders/ folder and reference them here.
  renders: [
    // { url: "renders/render-north.jpg",  caption: "Northern Elevation" },
    // { url: "renders/render-street.jpg", caption: "Street View — Example St" },
    // { url: "renders/render-aerial.jpg", caption: "Aerial Perspective" },
  ],


  // ── PROJECT DESCRIPTION ───────────────────────────────────
  // HTML is supported. This appears under Project Information.
  projectDescription: `
    <h3>About This Proposal</h3>
    <p>
      A development application has been lodged with Council for works at the above address.
      Full details of the application are available for inspection at Council's offices and
      via the links in the Project Documents section below.
    </p>

    <h3>How to Have Your Say</h3>
    <p>
      We want to hear from the community. Use the <strong>Map View</strong> tab to place a
      comment pin at the location most relevant to your feedback. Select a comment type and
      share your thoughts.
    </p>
    <p>
      All submissions are reviewed before appearing publicly on this portal. Comments will
      also be considered as part of the formal assessment process.
    </p>

    <h3>Key Dates</h3>
    <ul>
      <li>Application lodged: [Date]</li>
      <li>Public exhibition opens: [Date]</li>
      <li>Public exhibition closes: [Date]</li>
    </ul>
  `,


  // ── PROJECT DOCUMENTS ─────────────────────────────────────
  // Links to DA documents (e.g. hosted on council's ePlanning portal).
  // Leave the array empty to hide the documents section.
  documents: [
    // { label: "Development Application Plans",        url: "#", type: "PDF" },
    // { label: "Statement of Environmental Effects",   url: "#", type: "PDF" },
    // { label: "Traffic Impact Assessment",            url: "#", type: "PDF" },
    // { label: "Architectural Design Statement",       url: "#", type: "PDF" },
    // { label: "View Council's ePlanning Portal",      url: "#", type: "LINK" },
  ],

};
