import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { courses } from "@/data/courses";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: [0.2, 0, 0, 1] as const } }),
};

const emptyForm = { name: "", email: "", organization: "", subject: "", message: "", website: "" };

const Contact = () => {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  // "Register Your Interest" buttons on course pages link here with ?interest=<course name>
  const course = courses.find((c) => c.name === searchParams.get("interest"));
  const [formData, setFormData] = useState({
    ...emptyForm,
    subject: course ? `Course interest: ${course.name}` : "",
  });

  const submit = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("contact-inquiry", {
        body: { ...formData, course: course?.name },
      });
      if (error || !data?.ok) throw new Error("send failed");
    },
    onSuccess: () => {
      toast({ title: "Message sent", description: "Thank you. We have received your message." });
      setFormData(emptyForm);
    },
    onError: () => {
      toast({
        title: "Your message was not sent",
        description: "Please try again, or email info@econsult.africa.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submit.isPending) submit.mutate();
  };

  return (
    <Layout>
      <SEO
        title="Contact Econsult Africa — Courses & Enquiries"
        description="Get in touch with Econsult Africa about our courses, register your interest in a course in development, or ask about our economic intelligence work."
        path="/contact"
      />
      <section className="section-padding">
        <div className="container-page">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div>
              <motion.p initial="hidden" animate="visible" variants={fadeUp} custom={0} className="font-mono text-xs text-gold uppercase tracking-widest mb-4">Contact</motion.p>
              <motion.h1 initial="hidden" animate="visible" variants={fadeUp} custom={1} className="text-4xl md:text-5xl font-bold text-foreground leading-[1.1] mb-6">
                {course ? `Register your interest in ${course.name}.` : "Get in touch with Econsult Africa."}
              </motion.h1>
              <motion.p initial="hidden" animate="visible" variants={fadeUp} custom={2} className="text-lg text-muted-foreground leading-relaxed mb-12">
                {course
                  ? `${course.name} is currently in development. Leave your details and we will let you know when it opens.`
                  : "Ask about our courses, register your interest in a course that is in development, or enquire about our economic intelligence work."}
              </motion.p>

              <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={3} className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <a href="mailto:info@econsult.africa" className="text-sm font-medium text-foreground hover:text-primary">info@econsult.africa</a>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <MapPin className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p className="text-sm font-medium text-foreground">Nairobi, Kenya</p>
                  </div>
                </div>
              </motion.div>
            </div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}>
              <form onSubmit={handleSubmit} className="bg-background rounded-lg border border-border p-8 card-shadow space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="text-sm font-medium text-foreground mb-2 block">Name</label>
                    <Input id="contact-name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required maxLength={200} placeholder="Your name" />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="text-sm font-medium text-foreground mb-2 block">Email</label>
                    <Input id="contact-email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required maxLength={320} placeholder="you@example.com" />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-organization" className="text-sm font-medium text-foreground mb-2 block">Organization</label>
                  <Input id="contact-organization" value={formData.organization} onChange={(e) => setFormData({ ...formData, organization: e.target.value })} maxLength={200} placeholder="Your organization (optional)" />
                </div>
                <div>
                  <label htmlFor="contact-subject" className="text-sm font-medium text-foreground mb-2 block">Subject</label>
                  <Input id="contact-subject" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} required maxLength={300} placeholder="A course, a partnership, or something else" />
                </div>
                <div>
                  <label htmlFor="contact-message" className="text-sm font-medium text-foreground mb-2 block">Message</label>
                  <Textarea id="contact-message" value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} required maxLength={5000} rows={5} placeholder="How can we help?" />
                </div>
                {/* Hidden field that people leave empty */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input id="contact-website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={(e) => setFormData({ ...formData, website: e.target.value })} />
                </div>
                <Button variant="hero" size="lg" type="submit" className="w-full hover-sink" disabled={submit.isPending}>
                  {submit.isPending ? "Sending…" : "Send Message"}
                </Button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
