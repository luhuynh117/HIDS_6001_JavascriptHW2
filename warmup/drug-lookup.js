import dayjs from 'dayjs';

const drugName = process.argv.slice(2).join(' ').trim();

if (!drugName) {
  console.log('Usage: node warmup/drug-lookup.js <generic-drug-name>');
  process.exit(1);
}

const url = `https://api.fda.gov/drug/label.json?search=openfda.generic_name:${encodeURIComponent(drugName)}&limit=3`;

async function lookupDrug() {
  try {
    const res = await fetch(url);

    if (res.status === 404) {
      console.log(`No FDA drug labels found for "${drugName}". Check the spelling or try a generic name.`);
      return;
    }

    if (!res.ok) {
      console.error(`openFDA request failed with status ${res.status} (${res.statusText}).`);
      return;
    }

    const data = await res.json();

    data.results.forEach((result, index) => {
      const brandName = result.openfda?.brand_name?.[0] ?? 'Unknown brand name';
      const labelDate = result.effective_time
        ? dayjs(result.effective_time).format('MMM D, YYYY')
        : 'Unknown date';
      const indications = result.indications_and_usage?.[0]
        ? result.indications_and_usage[0].slice(0, 90)
        : 'No indications listed';

      console.log(`\nResult ${index + 1}`);
      console.log(`Brand Name:  ${brandName}`);
      console.log(`Label Date:  ${labelDate}`);
      console.log(`Indications: ${indications}...`);
    });
  } catch (error) {
    console.error('Network or parsing error:', error.message);
  }
}

lookupDrug();