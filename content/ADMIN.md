Militia Admin Panel — Analytics
Requirements
Nov 26, 2026 · @Abhishek Santhosh
The analytics section should show, at a glance, whether website visits are turning into
applications and enrolments. The first version covers the overview dashboard, admissions
funnel, lead sources and banner performance.
1. Overview dashboard
The landing screen answers "how are we doing this period?" in one view.
Date range picker: today, 7 days, 30 days, this month or a custom range, compared
with the previous period (for example, "▲ 18% vs last month").
Summary cards:
Total visitors and unique visitors
Applications submitted
Enquiries received
WhatsApp button clicks
Call button clicks
Conversion rate: visitors who applied or enquired
Trend chart: visitors, applications and enquiries per day on one line chart.
2. Admissions funnel
The funnel shows where prospective students drop off between first visit and enrolment.
1. Visited site
2. Viewed Courses page
3. Opened Application page
4. Submitted application
5. Contacted by staff
6. Visited institute
7. Enrolled
The drop-off percentage at each step.
Applications broken down by course (Diploma, Advanced, Master).
Enrolment rate: enrolled ÷ applications.
Militia Admin Panel — Analytics Requirements
Page 1 of 4
Applications by status: New, Contacted, Visited, Enrolled, Not interested.
Average time from application to first contact, to show how fast staff follow up.
3. Lead sources
Lead sources show which channels bring real students, not just visits.
Where visitors and applicants came from: Google search, Instagram, Facebook,
YouTube, WhatsApp shares, direct or other websites.
UTM tracking, so ad campaigns and Instagram links can be measured separately.
Applications by source.
Location of visitors and applicants by district and town.
4. Banner & popup performance
Each admission banner reports whether it drove applications.
For each banner or popup:
Views
Clicks
Close rate
Click-through rate
Applications that came from it
A comparison of banner types: welcome popup, announcement bar and corner popup.
Data for the time each banner was live, based on its start and end dates.
5. Contact actions
Contact clicks show how people prefer to reach the institute.
Clicks on the WhatsApp button (floating button vs other buttons), Call, Email and
Google Maps / directions.
Which page each click came from.
Busiest days and hours, to help schedule staff.
6. Content performance
Content reports show which pages and posts lead to enquiries.
Militia Admin Panel — Analytics Requirements
Page 2 of 4
Pages: most-visited pages, average time on page and exit rate.
Courses: views of each course card and its enquire clicks.
Blog: views per post, read time, and posts that led to an application or enquiry.
Gallery: views.
Services: views of each service, and repair enquiries.
7. Devices & technical
Device data confirms the site works well for mobile visitors.
Mobile vs desktop vs tablet split.
Browser and operating system.
Page load speed (Core Web Vitals), especially on mobile.
Errors such as failed form submissions or broken links.
8. Reports
Reports let the admin share results without opening the dashboard.
Export any chart or table to CSV, Excel or PDF.
Automatic weekly and monthly email report to the admin, covering visitors,
applications, enrolments and top sources.
An alert when applications drop sharply, or when none arrive for a set number of days.
9. Technical requirements
Own event tracking in the database is needed so the funnel can join website visits with
application statuses.
Tracking: self-hosted tracking, or Google Analytics 4 plus own event tracking for form
submissions, clicks and banner views.
Events to track: page_view , course_view , apply_click , application_submit ,
enquiry_submit , whatsapp_click , call_click , banner_view , banner_click ,
banner_close .
Privacy: a cookie consent banner, and no personal data in analytics URLs.
Access: admin only by default, with optional view-only access for staff.
Performance: dashboards load fast by using pre-calculated daily totals instead of raw
events.
Militia Admin Panel — Analytics Requirements
Page 3 of 4
10. Version 1 priority
Build these four first, because they directly show whether admissions marketing is
working:
1. Overview dashboard
2. Admissions funnel
3. Lead sources
4. Banner & popup performance
Content performance, device data and automatic reports can follow in a later phase.
Militia Admin Panel — Analytics Requirements
Page 4 of 4