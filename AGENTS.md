# Access control

- Keep private profiles, device identifiers and financial records behind owner/admin policies; community displays use explicitly allowlisted public projections so tightening private access does not break social features.
- Resolve database administrator access through protected role membership, never browser storage or user-editable account metadata, so account claims cannot grant privileges.
# Courses and enquiries

- Course names, status, descriptions, links and module lists live only in `src/data/courses.ts`; cards, landing pages, footer and the contact form read from it so a status or copy change is made once.
- Course marks render through `src/components/courses/CourseIcon.tsx` and course landing pages through `CoursePageShell`, so all course pages keep one structure.
- Public contact and course-interest submissions go through the `contact-inquiry` edge function, which stores them in `public.inquiries` and then notifies the project owner; never show a success message from client state alone.
- The former homepage lives at `/economic-intelligence`; links meant for the Forecast Arena point to `/forecast-arena`, not `/`.

# Typography

- The Tailwind `font-mono` token (and `.font-mono-data`) is the editorial label-and-figures face set in `tailwind.config.ts`, not a monospace; keep using that class for eyebrows and numbers so the face changes in one place.
