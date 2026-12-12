import { test, expect } from '@playwright/test';

const mockSettings = {
  schoolName: 'KBS Public School',
  tagline: 'Excellence in Education',
  affiliationText: 'Affiliated to CBSE',
  contact: {
    primaryPhone: '+91 98765 43210',
    email: 'info@kbsschool.edu.in',
    address: 'KBS Campus Road',
    workingHours: 'Mon - Sat: 8:00 AM - 2:30 PM',
  },
  socialLinks: { facebook: '', instagram: '', youtube: '', linkedin: '' },
  footer: { description: 'School CMS E2E test footer.', copyrightText: 'KBS Public School' },
  homepage: {
    heroHeading: 'Shaping Future Leaders',
    heroHighlight: 'Through Excellence',
    heroDescription: 'Modern dynamic school education.',
    heroImages: [],
  },
  announcementBar: { enabled: true },
};

const setupPublicApiMocks = async (page) => {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const pathname = url.pathname;

    if (pathname === '/api/auth/me') {
      return route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, error: 'Authentication required' }),
      });
    }
    if (pathname === '/api/settings') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: mockSettings }),
      });
    }
    if (pathname === '/api/teachers') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          count: 1,
          total: 1,
          data: [
            {
              _id: '660000000000000000000001',
              name: 'Dr. Ananya Sharma',
              designation: 'Senior Physics Faculty',
              qualification: ['Ph.D. Physics', 'B.Ed.'],
              subjects: ['Physics'],
              section: 'High',
              experience: 12,
              isActive: true,
            },
          ],
        }),
      });
    }
    if (pathname === '/api/announcements') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          count: 1,
          total: 1,
          data: [
            {
              _id: '660000000000000000000002',
              title: 'Admissions Open 2026-27',
              body: 'Online applications are open.',
              type: 'academic',
              category: 'Admissions',
              publishedAt: '2026-03-01T00:00:00.000Z',
            },
          ],
        }),
      });
    }
    if (pathname === '/api/events' || pathname === '/api/gallery' || pathname === '/api/leadership' || pathname === '/api/committees') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, count: 0, total: 0, data: [] }),
      });
    }
    if (pathname === '/api/about' || pathname === '/api/academics' || pathname === '/api/admissions') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            heroTitle: 'Academic',
            heroHighlight: 'Excellence',
            heroDescription: 'Comprehensive curriculum.',
            wings: [],
            coreValues: [],
          },
        }),
      });
    }

    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data: [] }),
    });
  });
};

test.describe('KBS Public School E2E', () => {
  test('renders public home page with database-driven settings and announcements', async ({ page }) => {
    await setupPublicApiMocks(page);
    await page.goto('/');

    await expect(page.getByText('Shaping Future Leaders')).toBeVisible();
    await expect(page.getByText('Admissions Open 2026-27').first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Teachers' }).first()).toBeVisible();
  });

  test('navigates to Teachers directory and filters database teachers', async ({ page }) => {
    await setupPublicApiMocks(page);
    await page.goto('/teachers');

    await expect(page.getByText('Dr. Ananya Sharma')).toBeVisible();
    await page.getByPlaceholder(/Search teachers/i).fill('Ananya');
    await expect(page.getByText('Senior Physics Faculty')).toBeVisible();
  });

  test('blocks unauthenticated visitors from /admin/dashboard and redirects to /admin/login', async ({ page }) => {
    await setupPublicApiMocks(page);
    await page.goto('/admin/dashboard');

    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole('button', { name: /Sign In|Login/i })).toBeVisible();
  });

  test('allows authenticated admin login and renders admin dashboard', async ({ page }) => {
    let loggedIn = false;

    await setupPublicApiMocks(page);
    await page.route('**/api/auth/login', async (route) => {
      loggedIn = true;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Login successful',
          user: { id: 'admin-1', name: 'Amit Singh', email: 'admin@kbs.edu', role: 'admin' },
        }),
      });
    });
    await page.route('**/api/auth/me', async (route) => {
      if (!loggedIn) {
        return route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ success: false, error: 'Authentication required' }),
        });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          user: { id: 'admin-1', name: 'Amit Singh', email: 'admin@kbs.edu', role: 'admin' },
        }),
      });
    });
    await page.route('**/api/dashboard/overview', async (route) => {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            stats: {
              teachers: 12,
              activeTeachers: 12,
              leadership: 3,
              galleryAlbums: 5,
              publishedAlbums: 5,
              events: 6,
              upcomingEvents: 3,
              announcements: 8,
              unreadMessages: 2,
              contactMessages: 5,
              pendingAdmissions: 4,
              admissions: 4,
            },
            recentActivity: [],
          },
        }),
      });
    });

    await page.goto('/admin/login');
    await page.locator('input[type="email"]').fill('admin@kbs.edu');
    await page.locator('input[type="password"]').fill('StrongPass1!');
    await page.getByRole('button', { name: /Sign In|Login/i }).click();

    await expect(page).toHaveURL(/\/admin\/dashboard/);
    await expect(page.getByText('Amit Singh').first()).toBeVisible();
  });

  test('highlights the exact background square tile directly under the cursor', async ({ page }) => {
    await setupPublicApiMocks(page);
    await page.goto('/admin/login');
    await expect(page.getByText('Sign In to Console')).toBeVisible();

    const targetX = 140;
    const targetY = 380;
    await page.mouse.move(targetX, targetY);

    const rects = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.kbs-tile-active')).map((el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      });
    });

    expect(rects.length).toBeGreaterThan(0);
    const matching = rects.find(
      (r) => targetX >= r.left - 1 && targetX <= r.right + 1 && targetY >= r.top - 1 && targetY <= r.bottom + 1
    );
    expect(matching).toBeDefined();
  });
});
