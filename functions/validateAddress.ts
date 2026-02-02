import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// Fallback validation without Google API
function fallbackAddressValidation(address) {
  // Parse German address format
  const parts = address.split(',').map(p => p.trim());
  
  // Try to extract postal code (5 digits)
  const postalCodeMatch = address.match(/\b(\d{5})\b/);
  const postalCode = postalCodeMatch ? postalCodeMatch[1] : '';
  
  // Try to extract city (word after postal code)
  const cityMatch = address.match(/\d{5}\s+([A-ZÄÖÜa-zäöüß]+(?:\s+[A-ZÄÖÜa-zäöüß]+)*)/);
  const city = cityMatch ? cityMatch[1] : '';
  
  // Try to extract street and number
  const streetMatch = address.match(/^([A-ZÄÖÜa-zäöüß\s]+)\s+(\d+[a-zA-Z]?)/);
  const street = streetMatch ? streetMatch[1].trim() : '';
  const streetNumber = streetMatch ? streetMatch[2] : '';
  
  // Determine state from postal code (rough approximation)
  const state = getStateFromPostalCode(postalCode);
  
  return {
    valid: true,
    formatted_address: address,
    street,
    street_number: streetNumber,
    city,
    postal_code: postalCode,
    state,
    country: 'Deutschland',
    latitude: null,
    longitude: null,
    place_id: null,
    fallback: true
  };
}

function getStateFromPostalCode(postalCode) {
  if (!postalCode) return '';
  
  const firstTwo = parseInt(postalCode.substring(0, 2));
  
  if (firstTwo >= 1 && firstTwo <= 19) return 'Brandenburg';
  if (firstTwo >= 20 && firstTwo <= 27) return 'Hamburg';
  if (firstTwo >= 28 && firstTwo <= 29) return 'Bremen';
  if (firstTwo >= 30 && firstTwo <= 38) return 'Niedersachsen';
  if (firstTwo >= 39 && firstTwo <= 39) return 'Sachsen-Anhalt';
  if (firstTwo >= 40 && firstTwo <= 48) return 'Nordrhein-Westfalen';
  if (firstTwo >= 49 && firstTwo <= 49) return 'Niedersachsen';
  if (firstTwo >= 50 && firstTwo <= 53) return 'Nordrhein-Westfalen';
  if (firstTwo >= 54 && firstTwo <= 56) return 'Rheinland-Pfalz';
  if (firstTwo >= 57 && firstTwo <= 59) return 'Nordrhein-Westfalen';
  if (firstTwo >= 60 && firstTwo <= 64) return 'Hessen';
  if (firstTwo >= 65 && firstTwo <= 69) return 'Rheinland-Pfalz';
  if (firstTwo >= 70 && firstTwo <= 76) return 'Baden-Württemberg';
  if (firstTwo >= 77 && firstTwo <= 79) return 'Baden-Württemberg';
  if (firstTwo >= 80 && firstTwo <= 87) return 'Bayern';
  if (firstTwo >= 88 && firstTwo <= 89) return 'Baden-Württemberg';
  if (firstTwo >= 90 && firstTwo <= 96) return 'Bayern';
  if (firstTwo >= 97 && firstTwo <= 99) return 'Thüringen';
  
  return '';
}

const GOOGLE_PLACES_API_KEY = Deno.env.get('GOOGLE_PLACES_API_KEY');

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);

    const { address } = await req.json();

    if (!address) {
      return Response.json({ error: 'Missing address' }, { status: 400 });
    }

    // If no API key or API key doesn't work, use fallback validation
    if (!GOOGLE_PLACES_API_KEY) {
      return Response.json(fallbackAddressValidation(address));
    }

    // Geocode the address
    const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&region=de&key=${GOOGLE_PLACES_API_KEY}`;
    console.log('Geocoding address:', address);
    
    const geocodeResponse = await fetch(geocodeUrl);
    const geocodeData = await geocodeResponse.json();
    
    console.log('Geocode response status:', geocodeData.status);
    console.log('Geocode results count:', geocodeData.results?.length || 0);

    if (geocodeData.status === 'REQUEST_DENIED') {
      console.error('API Key issue:', geocodeData.error_message);
      // Fallback to basic validation if API key has issues
      return Response.json(fallbackAddressValidation(address));
    }

    if (geocodeData.status !== 'OK' || !geocodeData.results?.[0]) {
      console.log('Geocode API failed, using fallback. Status:', geocodeData.status);
      // Use fallback validation for any API error
      return Response.json(fallbackAddressValidation(address));
    }

    const result = geocodeData.results[0];
    const { address_components, formatted_address, geometry } = result;

    // Extract address components
    const getComponent = (types) => {
      const component = address_components.find(c => 
        types.some(type => c.types.includes(type))
      );
      return component?.long_name || '';
    };

    const addressData = {
      valid: true,
      formatted_address,
      street: getComponent(['route']),
      street_number: getComponent(['street_number']),
      city: getComponent(['locality', 'postal_town']),
      postal_code: getComponent(['postal_code']),
      state: getComponent(['administrative_area_level_1']),
      country: getComponent(['country']),
      latitude: geometry.location.lat,
      longitude: geometry.location.lng,
      place_id: result.place_id
    };

    return Response.json(addressData);
  } catch (error) {
    console.error('Address validation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});