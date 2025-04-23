import { useState, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import type { DonationLocation, BoundingBox } from '@/src/types/api/types';
import NavBar from '@/src/common/components/layout/NavBar';
import Footer from '@/src/common/components/layout/Footer';
import { useTheme } from '@/src/context/ThemeContext';
import { useAuth } from '@/src/context/AuthContext';
import { getNearbyDonationLocations } from '@/src/app/donate/services/DonateMapApi';
import styles from '@/src/styles/Donate.module.css';
import { useRouter } from 'next/router';
import FilterBar from '@/src/app/donate/components/FilterBar';
import Link from 'next/link';
import { BusinessStatus } from '@/src/types/BusinessStatus';
import { FaChevronUp, FaChevronDown, FaList, FaArrowLeft, FaDonate } from 'react-icons/fa';
import MobileFilterBar from '@/src/app/donate/components/MobileFilterBar';
import SubscriptionGuard from '@/src/app/stripe/components/SubscriptionGuard';

const DonationMap = dynamic(
  () => import('../app/donate/components/DonateMapComponent').then((mod) => mod.default),
  {
    ssr: false,
    loading: () => <div>Loading map...</div>
  }
);

const LocationStatusIndicator = ({ location }: { location: DonationLocation }) => {
  if (!location.wellFedUser) return null;

  return (
    <div className={styles.statusIndicator}>
      <span className={`${styles.statusDot} ${location.currentlyAcceptingDonations ? styles.active : styles.inactive}`} />
      <span className={styles.statusText}>
        {location.currentlyAcceptingDonations ? 'Accepting Donations' : 'Not Accepting Donations'}
      </span>
    </div>
  );
};

const DonateMap = () => {
  const { isDarkMode } = useTheme();
  const { currentUser, loading: authLoading, businessStatus } = useAuth();
  const router = useRouter();
  const [selectedLocation, setSelectedLocation] = useState<DonationLocation | null>(null);
  const [locations, setLocations] = useState<DonationLocation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [initialBounds, setInitialBounds] = useState<BoundingBox | null>(null);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [flyToUserFn, setFlyToUserFn] = useState<(() => void) | null>(null);
  const [selectedInstructions, setSelectedInstructions] = useState<string | null>(null);
  const selectedCardRef = useRef<HTMLDivElement>(null);
  const [showOnlyActiveWellFed, setShowOnlyActiveWellFed] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

  const canPostDonations =
    (businessStatus !== BusinessStatus.NON_PROFIT_VERIFIED && 
     businessStatus !== BusinessStatus.NON_PROFIT_UNVERIFIED);

  const handleFlyToUser = useCallback((fn: () => void) => {
    setFlyToUserFn(() => fn);
  }, []);

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);
    
    return () => {
      window.removeEventListener('resize', checkIfMobile);
    };
  }, []);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      router.replace('/login');
    }
  }, [currentUser, authLoading, router]);

  useEffect(() => {
    const fetchInitialLocations = async () => {
      if (!currentUser?.uid) return;

      try {
        setIsLoading(true);
        setError(null);
        const data = await getNearbyDonationLocations();
        setLocations(data.organizations);
        if (data.boundingBox) {
          setInitialBounds(data.boundingBox);
        }
        if (data.userCoordinates) {
          setUserLocation(data.userCoordinates);
        }
      } catch (err) {
        if (err instanceof Error && err.message.includes('complete your profile')) {
          setError('Please complete your profile setup to see nearby donation locations. This helps us find locations near you.');
        } else {
          setError('Failed to load donation locations. Please try again later.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialLocations();
  }, [currentUser?.uid]);

  const handleFilterChange = (types: string[]) => {
    setSelectedTypes(types);
    setActiveFilters(types);
  };

  const filteredLocations = locations.filter(location => {
    if (showOnlyActiveWellFed) {
      if (!location.wellFedUser || !location.currentlyAcceptingDonations) {
        return false;
      }
    }

    return activeFilters.length === 0 ||
           activeFilters.includes(location.nteeCdDescription.split(' - ')[0]);
  });

  const handleInstructionsClick = (e: React.MouseEvent, instructions: string) => {
    e.stopPropagation(); // Prevent location card click
    setSelectedInstructions(instructions);
  };

  const canPostDonationToLocation = (location: DonationLocation | null) => {
    if (!location) return true; // No location selected, allow general posting
    if (!location.wellFedUser) return true; // Non-WellFed users can always receive
    return location.currentlyAcceptingDonations; // WellFed users must be accepting
  };

  useEffect(() => {
    if (selectedLocation && selectedCardRef.current) {
      selectedCardRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
      });
    }
  }, [selectedLocation]);

  useEffect(() => {
    if (isMobile && selectedLocation) {
      setIsSidebarCollapsed(true);
    }
  }, [selectedLocation, isMobile]);

  useEffect(() => {
    if (isMobile) {
      if (selectedLocation) {
        setShowSelectedOnly(true);
        setIsSidebarCollapsed(false);
      } else {
        setShowSelectedOnly(false);
      }
    }
  }, [selectedLocation, isMobile]);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const handleBackToList = () => {
    setShowSelectedOnly(false);
    setSelectedLocation(null);
  };

  const getAvailableTypes = (locations: DonationLocation[]) => {
    const typeMap = new Map<string, string>();
    
    locations.forEach(location => {
      const [code, description] = location.nteeCdDescription.split(' - ');
      typeMap.set(code, description);
    });
    
    return Array.from(typeMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([code, description]) => ({
        code,
        description
      }));
  };

  if (authLoading || !currentUser) {
    return (
      <div className={`${styles.pageContainer} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
        <NavBar />
        <div className={styles.mainContent}>
          <div className={styles.loading}></div>
        </div>
        <Footer />
      </div>
    );
  }

  const donationMapContent = (
        <div className={`${styles.pageContainer} ${isDarkMode ? styles.darkTheme : styles.lightTheme}`}>
          <NavBar/>
          <div className={styles.mainContent}>
            <div className={styles.filterBarContainer}>
              <FilterBar
                  onFilterChange={handleFilterChange}
                  onWellFedFilterChange={setShowOnlyActiveWellFed}
                  showOnlyActiveWellFed={showOnlyActiveWellFed}
                  locations={locations}
                  userLocation={userLocation}
                  onFindMe={() => flyToUserFn && flyToUserFn()}
              />
            </div>
            <div className={styles.container}>
              <div
                  className={`${styles.sidebar} ${isSidebarCollapsed ? styles.sidebarCollapsed : ''} ${showSelectedOnly && selectedLocation ? styles.sidebarWithSelection : ''}`}>
                {isMobile && (
                    <div className={styles.sidebarHeader} onClick={toggleSidebar}>
                      <div className={styles.collapseIndicator}></div>
                      <div className={styles.sidebarHeaderContent}>
                        <p className={styles.totalLocations}>Total Locations: {filteredLocations.length}</p>
                      </div>
                    </div>
                )}

                {!isMobile && (
                    <div className={styles.sidebarHeader}>
                      {canPostDonations && (
                          <div className={styles.postDonationWrapper}>
                            <Link
                                href={selectedLocation
                                    ? `/profile?tab=postDonation&ein=${selectedLocation.ein}&name=${encodeURIComponent(selectedLocation.name)}&address=${encodeURIComponent(selectedLocation.address)}`
                                    : '/profile?tab=postDonation'
                                }
                                className={`${styles.postDonationButton} ${!canPostDonationToLocation(selectedLocation) ? styles.disabled : ''}`}
                                onClick={(e) => {
                                  if (!canPostDonationToLocation(selectedLocation)) {
                                    e.preventDefault();
                                  }
                                }}
                            >
                              Post Donation
                            </Link>
                            {selectedLocation?.wellFedUser && !selectedLocation.currentlyAcceptingDonations && (
                                <div className={styles.postDonationTooltip}>
                                  This organization is not currently accepting donations
                                </div>
                            )}
                          </div>
                      )}
                      <p className={styles.totalLocations}>Total Locations: {filteredLocations.length}</p>
                    </div>
                )}

                {error && (
                    <div className={styles.error}>
                      {error}
                    </div>
                )}

                <div className={styles.locationList}>
                  {isLoading ? (
                      <div className={styles.loading}>Loading locations...</div>
                  ) : filteredLocations.length === 0 ? (
                      <div className={styles.noLocations}>
                        No donation locations found with selected filters.
                      </div>
                  ) : (
                      filteredLocations.map(location => (
                          <div
                              key={location.ein}
                              ref={selectedLocation?.ein === location.ein ? selectedCardRef : null}
                              className={`${styles.locationCard} ${selectedLocation?.ein === location.ein ? styles.selected : ''}`}
                              onClick={() => setSelectedLocation(location)}
                          >
                            <div className={styles.locationCardHeader}>
                              <h3>{location.name}</h3>
                              <LocationStatusIndicator location={location}/>
                            </div>
                            <p>{location.address}</p>
                            <p className={styles.ein}>EIN: {location.ein}</p>
                            <div className={styles.locationCardFooter}>
                        <span
                            className={`${styles.locationType} ${styles[location.nteeCdDescription.split(' - ')[0].toLowerCase()]}`}>
                          {location.nteeCdDescription}
                        </span>
                              {location.donationInstructions && (
                                  <button
                                      className={styles.instructionsButton}
                                      onClick={(e) => handleInstructionsClick(e, location.donationInstructions!)}
                                  >
                                    Donation Instructions
                                  </button>
                              )}
                            </div>
                          </div>
                      ))
                  )}
                </div>

                {isMobile && selectedLocation && (
                    <div className={styles.selectedCardContainer}>
                      <button className={styles.backToListButton} onClick={handleBackToList}>
                        <FaArrowLeft/> Back to list
                      </button>
                      <div className={styles.locationCard}>
                        <div className={styles.locationCardHeader}>
                          <h3>{selectedLocation.name}</h3>
                          <LocationStatusIndicator location={selectedLocation}/>
                        </div>
                        <p>{selectedLocation.address}</p>
                        <p className={styles.ein}>EIN: {selectedLocation.ein}</p>
                        <div className={styles.locationCardFooter}>
                      <span
                          className={`${styles.locationType} ${styles[selectedLocation.nteeCdDescription.split(' - ')[0].toLowerCase()]}`}>
                        {selectedLocation.nteeCdDescription}
                      </span>
                          {selectedLocation.donationInstructions && (
                              <button
                                  className={styles.instructionsButton}
                                  onClick={(e) => handleInstructionsClick(e, selectedLocation.donationInstructions!)}
                              >
                                Donation Instructions
                              </button>
                          )}
                        </div>
                      </div>
                    </div>
                )}

                {isMobile && canPostDonations && (
                    <Link
                        href={selectedLocation
                            ? `/profile?tab=postDonation&ein=${selectedLocation.ein}&name=${encodeURIComponent(selectedLocation.name)}&address=${encodeURIComponent(selectedLocation.address)}`
                            : '/profile?tab=postDonation'
                        }
                        className={`${styles.floatingPostDonation} ${selectedLocation && !canPostDonationToLocation(selectedLocation) ? styles.disabled : ''}`}
                        onClick={(e) => {
                          if (selectedLocation && !canPostDonationToLocation(selectedLocation)) {
                            e.preventDefault();
                          }
                        }}
                        title="Post Donation"
                    >
                      <FaDonate/>
                      <span>Post Donation</span>
                    </Link>
                )}
              </div>

              <div className={styles.mapContainer}>
                <DonationMap
                    locations={filteredLocations}
                    selectedLocation={selectedLocation}
                    setSelectedLocation={setSelectedLocation}
                    setLocations={setLocations}
                    initialBounds={initialBounds}
                    userLocation={userLocation}
                    onFlyToUser={handleFlyToUser}
                />
              </div>

              {isMobile && (
                  <button className={styles.sidebarToggle} onClick={toggleSidebar}>
                    <FaList/>
                  </button>
              )}
            </div>
            <div className={styles.disclaimer}>
              This product uses the Census Bureau Data API but is not endorsed or certified by the Census Bureau.
            </div>
          </div>
          <Footer/>

          {selectedInstructions && (
              <div className={styles.modalOverlay} onClick={() => setSelectedInstructions(null)}>
                <div className={styles.modal} onClick={e => e.stopPropagation()}>
                  <h3>Donation Instructions</h3>
                  <div className={styles.modalContent}>
                    {selectedInstructions}
                  </div>
                  <button
                      className={styles.modalClose}
                      onClick={() => setSelectedInstructions(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
          )}

          <MobileFilterBar
              onFilterChange={handleFilterChange}
              onWellFedFilterChange={setShowOnlyActiveWellFed}
              showOnlyActiveWellFed={showOnlyActiveWellFed}
              availableTypes={getAvailableTypes(locations)}
              selectedTypes={selectedTypes}
              onFindMe={() => flyToUserFn && flyToUserFn()}
          />
        </div>
  );

  return (
      <SubscriptionGuard>
        {donationMapContent}
      </SubscriptionGuard>
  );
};


export default DonateMap;