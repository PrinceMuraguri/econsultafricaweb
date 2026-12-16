import { courses } from "@/data/courses";
import CourseCard from "./CourseCard";

const CourseGrid = () => (
  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
    {courses.map((course) => (
      <CourseCard key={course.slug} course={course} />
    ))}
  </div>
);

export default CourseGrid;
