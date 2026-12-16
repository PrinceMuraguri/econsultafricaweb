import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import CourseGrid from "@/components/courses/CourseGrid";

const Courses = () => (
  <Layout>
    <SEO
      title="Our Courses — Econsult Africa"
      description="The Econsult Africa course portfolio: Gĩkũyũ Online Classes (available now), plus Economics Made Fun, AI for Work and Monitoring & Evaluation in development."
      path="/courses"
    />
    <section className="section-padding">
      <div className="container-page">
        <div className="mb-12 max-w-2xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">Our courses</p>
          <h1 className="mb-6 text-4xl font-bold leading-[1.1] text-foreground md:text-5xl">
            Practical knowledge, one course at a time.
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Econsult Africa develops digital educational products and self-paced learning experiences. Gĩkũyũ Online
            Classes is available today; the other three courses are in development.
          </p>
        </div>
        <CourseGrid />
        <Link to="/" className="mt-12 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to Econsult Africa
        </Link>
      </div>
    </section>
  </Layout>
);

export default Courses;
