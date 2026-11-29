/**
 * Publications, taken from the group website (https://sal-research.github.io/publications.json).
 *
 * The list itself is maintained only in the SAL-Research repository. CI refreshes
 * group-publications.json with `node src/fetch-publications.js` before every build (and the
 * site rebuilds daily), so new papers appear here without editing this repository. The JSON
 * file committed next to this one is the fallback used when the download fails or for local
 * builds; run `node src/fetch-publications.js` to refresh it by hand.
 */
const group = require('./group-publications.json');

// Only papers I am an author on (the group list could in principle contain others).
const isMe = author => /ya[gğ]l[iı]k[cç][iı]/i.test(author.lastname || '');
const mine = list => (list || []).filter(pub => (pub.authors || []).some(isMe));

const theses = mine(group.theses);
const selected_publications = mine(group.selected_publications);
const other_publications = mine(group.other_publications);

const publications = selected_publications.concat(other_publications, theses);

// Count occurrences of each venue text
const venue_counts = {
  "International Symposium on High-Performance Computer Architecture (HPCA)": 0,
  "International Symposium on Computer Architecture (ISCA)": 0,
  "International Symposium on Microarchitecture (MICRO)": 0,
  "IEEE/IFIP International Conference on Dependable Systems and Networks (DSN)": 0,
  "IEEE/IFIP International Conference on Dependable Systems and Networks Disrupt Track (DSN Disrupt)": 0,
  "Design, Automation & Test in Europe Conference & Exhibition (DATE)": 0,
  "International Conference on Architectural Support for Programming Languages and Operating Systems (ASPLOS)": 0,
  "IEEE VLSI Test Symposium (VTS)": 0,
  "Asia and South Pacific Design Automation Conference (ASP-DAC)": 0,
  "USENIX Security Symposium": 0,
  "Network and Distributed System Security Symposium (NDSS)": 0,
  "ACM International Conference on Measurement and Modeling of Computer Systems (SIGMETRICS)": 0,
  "Workshop on DRAM Security (DRAMsec)": 0
};

publications.forEach(pub => {
  const venue = pub.venue;
  // if one of the venue_counts keys is a substring of venue, count it
  Object.keys(venue_counts).forEach(key => {
    if (venue.includes(key)) {
      venue_counts[key] = venue_counts[key] + 1;
    }
  }
  );
});

// Convert venue_counts to sorted array for template
const venue_counts_array = Object.entries(venue_counts)
  .sort((a, b) => b[1] - a[1]); // Sort by count descending

// Log the results
console.log('Venue occurrence counts:');
venue_counts_array.forEach(([venue, count]) => {
  console.log(`${count}x: ${venue}`);
});

// Drop the venue_counts_array entry if count is zero
for (let i = venue_counts_array.length - 1; i >= 0; i--) {
  if (venue_counts_array[i][1] === 0) {
    venue_counts_array.splice(i, 1);
  }
}

// Go through the authors of each publication and create a list of unique authors across all publications in the last five years 
const currentYear = new Date().getFullYear();
const fiveYearsAgo = currentYear - 5;

const uniqueAuthorsLastFiveYears = new Set();

uniqueAuthorsLastFiveYears.add("Onur Mutlu"); // Ensure Onur Mutlu is included
uniqueAuthorsLastFiveYears.add("Oğuz Ergin"); // Ensure Oğuz Ergin is included
uniqueAuthorsLastFiveYears.add("Saugata Ghose"); // Ensure Saugata Ghose is included

publications.forEach(pub => {
  if (pub.year >= fiveYearsAgo) {
    pub.authors.forEach(author => {
      const fullName = `${author.firstname} ${author.lastname}`;
      uniqueAuthorsLastFiveYears.add(fullName);
    });
  }
});
uniqueAuthorsLastFiveYears.delete("A. Giray Yağlıkçı"); // Remove self

// Convert Set to object with counts
const authorCounts = {};
publications.forEach(pub => {
  if (pub.year >= fiveYearsAgo) {
    pub.authors.forEach(author => {
      const fullName = `${author.firstname} ${author.lastname}`;
      if (uniqueAuthorsLastFiveYears.has(fullName)) {
        authorCounts[fullName] = (authorCounts[fullName] || 0) + 1;
      }
    });
  }
});

// Convert to sorted array by count (descending) then alphabetically
const uniqueAuthorsArray = Object.entries(authorCounts)
  .sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1]; // Sort by count descending
    return a[0].localeCompare(b[0]); // Then alphabetically
  });

console.log(`\nUnique authors in publications from ${fiveYearsAgo}-${currentYear}:`);
console.log(`Total: ${uniqueAuthorsArray.length} authors`);
uniqueAuthorsArray.forEach(([author, count]) => {
  console.log(`  ${count}x - ${author}`);
});


module.exports = {
  publications,
  theses,
  selected_publications,
  other_publications,
  venue_counts: venue_counts_array,
  unique_authors_last_five_years: uniqueAuthorsArray
};