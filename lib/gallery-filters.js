// Search runs on the fetched list, so typing does not query MySQL again.
export function filterDestinations(destinations, filters) {
  const {
    savedOnly = false,
    search = '',
    category = 'All places',
    region = 'All regions',
    status = 'all',
    sort = 'featured'
  } = filters;
  const searchText = search.trim().toLowerCase();
  const matchingDestinations = destinations.filter(destination => {
    const matchesSavedList = !savedOnly || Boolean(destination.status);
    const matchesStatus = status === 'all' || destination.status === status;
    const matchesCategory = category === 'All places' || destination.category === category;
    const matchesRegion = region === 'All regions' || destination.region === region;
    const searchableText = `${destination.name} ${destination.province} ${destination.description}`;
    const matchesSearch = searchableText.toLowerCase().includes(searchText);
    return matchesSavedList && matchesStatus && matchesCategory && matchesRegion && matchesSearch;
  });

  // filter() creates a new array; sorting it does not change React's original state.
  return matchingDestinations.sort((first, second) => {
    if (sort === 'az') {
      return first.name.localeCompare(second.name);
    }
    if (sort === 'za') {
      return second.name.localeCompare(first.name);
    }
    return Number(second.featured) - Number(first.featured) || first.id - second.id;
  });
}
