import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { street, zip_code, city, country } = await req.json();

    if (!street || !zip_code || !city) {
      return Response.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const apiKey = Deno.env.get('GOOGLE_MAPS_API_KEY');
    if (!apiKey) {
      return Response.json(
        { error: 'Google Maps API key not configured' },
        { status: 500 }
      );
    }

    // Format address for Google Maps Geocoding API
    const address = `${street}, ${zip_code} ${city}, ${country || 'Deutschland'}`;

    // Call Google Geocoding API
    const geocodingUrl = new URL('https://maps.googleapis.com/maps/api/geocode/json');
    geocodingUrl.searchParams.set('address', address);
    geocodingUrl.searchParams.set('key', apiKey);

    const geocodingResponse = await fetch(geocodingUrl.toString());
    const geocodingData = await geocodingResponse.json();

    if (geocodingData.status !== 'OK' || !geocodingData.results || geocodingData.results.length === 0) {
      return Response.json(
        {
          verified: false,
          error: 'Address could not be verified',
          status: geocodingData.status
        },
        { status: 400 }
      );
    }

    const result = geocodingData.results[0];

    // Verify it's a residential/building address (not a vague location)
    const types = result.types || [];
    const isValidAddressType = types.includes('street_address') ||
                              types.includes('premise') ||
                              types.includes('subpremise');

    if (!isValidAddressType) {
      return Response.json(
        {
          verified: false,
          error: 'This address type is not supported. Please provide a specific building address.',
          status: 'INVALID_TYPE'
        },
        { status: 400 }
      );
    }

    // Extract components
    const components = result.address_components || [];
    const getComponent = (type) => {
      const component = components.find(c => c.types.includes(type));
      return component?.long_name || null;
    };

    return Response.json({
      verified: true,
      formatted_address: result.formatted_address,
      latitude: result.geometry.location.lat,
      longitude: result.geometry.location.lng,
      place_id: result.place_id,
      address_components: {
        street: getComponent('route'),
        house_number: getComponent('street_number'),
        postal_code: getComponent('postal_code'),
        city: getComponent('locality'),
        country: getComponent('country')
      },
      types: types
    });
  } catch (error) {
    console.error('Address verification error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});