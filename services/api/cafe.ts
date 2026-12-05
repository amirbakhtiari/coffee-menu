import { CafeStatus } from '../../types';

// Simulated server-side persistence for the override state
let serverClosedOverride: boolean | null = null;

/**
 * Calculates current status of the cafe based on server-side business hours
 * (Every day 10:00-22:00) and any manual administrative overrides in the system.
 */
function calculateStatus(): CafeStatus {
  const now = new Date();
  
  // Iran time is UTC + 3.5 hours
  const utcHours = now.getUTCHours();
  const utcMinutes = now.getUTCMinutes();
  const utcDay = now.getUTCDay();

  let localMinutes = utcMinutes + 30;
  let localHours = utcHours + 3;
  let localDay = utcDay;

  if (localMinutes >= 60) {
    localMinutes -= 60;
    localHours += 1;
  }
  if (localHours >= 24) {
    localHours -= 24;
    localDay = (localDay + 1) % 7;
  }

  let isClosed = false;
  if (serverClosedOverride !== null) {
    isClosed = serverClosedOverride;
  } else {
    // 10:00 to 22:00 every day
    isClosed = localHours < 10 || localHours >= 22;
  }

  const workingHoursText = 'همه روزهای هفته: ۱۰:۰۰ الی ۲۲:۰۰';

  return {
    isClosed,
    workingHoursText,
    isClosedOverride: serverClosedOverride
  };
}

/**
 * REST API call simulator: GET /api/cafe/status
 */
export const getCafeStatusApi = async (): Promise<CafeStatus> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(calculateStatus());
    }, 150);
  });
};

/**
 * REST API call simulator: POST /api/cafe/status/override
 */
export const updateCafeStatusOverrideApi = async (override: boolean | null): Promise<CafeStatus> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      serverClosedOverride = override;
      resolve(calculateStatus());
    }, 150);
  });
};
