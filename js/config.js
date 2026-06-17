/**
 * COMMUNITY ENGAGEMENT PORTAL — PROJECT CONFIGURATION
 * ===================================================
 * Beverley Park Seniors Living — 119–123 Rocky Point Road, Beverley Park
 * This is the only file to edit per project (plus uploading renders).
 */

const PROJECT_CONFIG = {

  // ── IDENTITY ─────────────────────────────────────────────
  projectName: "Beverley Park",
  projectTitle: "Beverley Park Seniors Living — Community Engagement",
  projectSubtitle: "Beverley Park Seniors Living",


  // ── APPLICATION DETAILS ───────────────────────────────────
  projectAddress: "119–123 Rocky Point Road, Beverley Park NSW 2217",
  daNumber: "SSD (Industry-specific SEARs – Housing)",
  consentAuthority: "NSW Department of Planning, Housing and Infrastructure (DPHI)",
  applicationType: "State Significant Development Application (SSDA)",

  // Display date for the consultation period end
  consultationEndDate: "September–October 2026 (anticipated)",
  consultationOpen: true,


  // ── MAP SETTINGS ──────────────────────────────────────────
  // Get your free token at https://account.mapbox.com/
  mapboxToken: "YOUR_MAPBOX_TOKEN_HERE",

  // Coordinates of the development site [longitude, latitude]
  mapCenter: [151.1235, -33.9745],
  mapZoom: 17,
  mapStyle: "mapbox://styles/mapbox/dark-v11",
  siteBoundary: null,


  // ── 3D RENDERS ────────────────────────────────────────────
  // Renders supplied by Jackson Teece (concept, June 2026).
  renders: [
    { url: "renders/01-rocky-point-road-street-view.jpg", caption: "Rocky Point Road frontage — street view" },
    { url: "renders/02-evening-street-view.jpg",          caption: "Rocky Point Road frontage at dusk" },
    { url: "renders/03-corner-view.jpg",                  caption: "Corner view from the street" },
    { url: "renders/04-main-entry-forecourt.jpg",         caption: "Main entry and landscaped forecourt" },
    { url: "renders/05-entry-signage-detail.jpg",         caption: "Façade and entry signage detail" },
    { url: "renders/06-upper-level-terraces.jpg",         caption: "Upper-level planted terraces" },
    { url: "renders/07-planted-balconies-detail.jpg",     caption: "Planted balconies — detail" },
    { url: "renders/08-site-location-aerial.jpg",         caption: "Site location, Beverley Park" },
  ],


  // ── PROJECT DESCRIPTION ───────────────────────────────────
  projectDescription: `
    <h3>About this proposal</h3>
    <p>
      Creative Vision is proposing a new seniors housing development at 119–123 Rocky Point
      Road, Beverley Park, to be assessed as a State Significant Development Application (SSDA).
      The proposal would deliver a five-storey seniors housing development comprising a
      residential aged care facility of 48 beds across three levels and 14 independent living
      units across two levels, together with a ground level of communal facilities, two
      basement levels (one of car parking and one of supporting communal facilities), and new
      landscaping. The three existing dwellings on the site would be demolished.
    </p>

    <h3>Why the State assesses this proposal</h3>
    <p>
      The proposal qualifies as State Significant Development because it is seniors housing in
      the Greater Sydney region with a development cost of more than $30 million and includes a
      residential aged care facility component. It is assessed by the NSW Department of Planning,
      Housing and Infrastructure (DPHI) rather than the local council. The proposal is
      permissible in the R4 zone under the Housing SEPP and does not involve a rezoning.
    </p>

    <h3>How to have your say</h3>
    <p>
      Mecone is managing community engagement on behalf of Creative Vision. Use the
      <strong>Map View</strong> tab to drop a comment pin at the location most relevant to your
      feedback, select a comment type, and share your thoughts. All submissions are reviewed
      before appearing publicly and are considered as the design and assessment progress.
    </p>
    <p>
      You can also contact the project team at any time at
      <a href="mailto:engage@mecone.com.au">engage@mecone.com.au</a> or on 02 8667 8668.
    </p>

    <h3>Indicative timing</h3>
    <ul>
      <li>Early engagement: 2026</li>
      <li>Lodgement of SSDA: August 2026</li>
      <li>Public exhibition by DPHI: September–October 2026 (anticipated)</li>
    </ul>
  `,


  // ── PROJECT DOCUMENTS ─────────────────────────────────────
  documents: [
    // { label: "Project Information Sheet",            url: "#", type: "PDF" },
    // { label: "Environmental Impact Statement",       url: "#", type: "PDF" },
    // { label: "Architectural Drawings",               url: "#", type: "PDF" },
    // { label: "View on the NSW Major Projects portal", url: "#", type: "LINK" },
  ],

};
