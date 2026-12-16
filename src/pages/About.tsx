import { motion } from "framer-motion";
import princeMuraguriImg from "@/assets/prince-muraguri.png";
import paoloImg from "@/assets/paolo-avitabile.jfif";
import pedroImg from "@/assets/pedro-zorzano.jfif";
import mosesImg from "@/assets/moses-macharia.jpeg";
import yuriAsset from "@/assets/yuri-zambarakji.png.asset.json";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: [0.2, 0, 0, 1] as const } }),
};

const team = [
  {
    name: "Prince Muraguri", role: "Founder & CEO", initials: "PM",
    bio: "Founder and CEO of Econsult Africa.",
    featured: true,
  },
  {
    name: "Moses Macharia", role: "Senior Analyst", initials: "MM",
    bio: "Moses brings rigorous analytical capability to Econsult Africa's research output, specializing in fiscal policy, trade dynamics, and sector-level economic modelling across East African markets.",
    featured: false,
    img: mosesImg,
  },
  {
    name: "Yuri Zambarakji", role: "Digital Marketing Specialist", initials: "YZ",
    bio: "Product builder with over ten years of experience in product development, from scaling software startups, including MeetFox (acquired by Brevo), to product strategy in technology consulting. Brings expertise in AI prototyping, agentic workflows and LLM evaluation.",
    featured: false,
    img: yuriAsset.url,
  },
];

const About = () => {
  return (
    <Layout>
      <SEO
        title="About Econsult Africa — Team & Mission"
        description="Econsult Africa is an Intelligence Marketplace building digital courses and AI-powered learning platforms, founded by Prince Muraguri: economist, educator and technology builder."
        path="/about"
      />
      {/* Hero */}
      <section className="section-padding">
        <div className="container-page">
          <div className="max-w-3xl">
            <motion.p initial="hidden" animate="visible" variants={fadeUp} custom={0} className="font-mono text-xs text-gold uppercase tracking-widest mb-4">About</motion.p>
            <motion.h1 initial="hidden" animate="visible" variants={fadeUp} custom={1} className="text-4xl md:text-5xl font-bold text-foreground leading-[1.1] mb-6">
              We make specialised knowledge accessible, practical and engaging.
            </motion.h1>
            <motion.p initial="hidden" animate="visible" variants={fadeUp} custom={2} className="text-lg text-muted-foreground leading-relaxed">
              Econsult Africa is an Intelligence Marketplace developing digital educational products and self-paced online courses. We began as an Africa-focused economic intelligence firm, translating macroeconomic signals into strategic clarity, and that analytical grounding now shapes how we build courses in language, economics, artificial intelligence and programme evaluation.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Mission & Approach */}
      <section className="pb-20 md:pb-28">
        <div className="container-page">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
              <h2 className="font-display font-bold text-2xl text-foreground mb-6">The Problem We Solve</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Most economic reports tell you what is happening. They rarely tell you what it means for <span className="text-foreground font-medium">your</span> organization.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Africa's economies are dynamic, complex, and full of opportunity — but only for those who understand the signals beneath the headlines.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                We are not a news service. We are not a consulting firm in the traditional sense. We are an intelligence firm — combining rigorous analysis with clear, actionable delivery.
              </p>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}
              className="bg-muted/50 rounded-lg border border-border p-8 card-shadow">
              <h3 className="font-display font-bold text-xl text-foreground mb-4">Our Approach</h3>
              <div className="space-y-4">
                {[
                  { num: "01", text: "We go deep on country-level economics — not surface-level overviews." },
                  { num: "02", text: "We translate macro signals into strategic implications for specific organizations." },
                  { num: "03", text: "We deliver on time, in formats designed for decision-makers." },
                  { num: "04", text: "We build long-term advisory relationships, not one-off transactions." },
                ].map((item) => (
                  <div key={item.num} className="flex gap-4">
                    <span className="font-mono text-sm font-bold text-gold">{item.num}</span>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section-padding bg-muted/50">
        <div className="container-page">
          <motion.p initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}
            className="font-mono text-xs text-gold uppercase tracking-widest mb-4">Team</motion.p>
          <motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}
            className="text-3xl md:text-4xl font-bold text-foreground mb-12">The People Behind Econsult Africa</motion.h2>

          {/* Founder Feature */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={2}
            className="bg-background rounded-lg border border-border p-8 md:p-12 card-shadow mb-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
              <div className="flex flex-col items-center md:items-start">
                <img src={princeMuraguriImg} alt="Prince Muraguri" className="w-28 h-28 rounded-full object-cover mb-4" />
              </div>
              <div className="md:col-span-3">
                <p className="font-mono text-xs text-gold uppercase tracking-widest mb-2">Founder & CEO</p>
                <h3 className="font-display font-bold text-2xl text-foreground mb-4">Prince Muraguri</h3>
                <div className="text-muted-foreground leading-relaxed space-y-5">
                  <p className="text-foreground font-medium">
                    Prince Muraguri is the Founder and CEO of Econsult Africa, an Intelligence Marketplace developing digital educational products, AI-powered learning platforms and practical technology solutions.
                  </p>
                  <p>
                    His professional journey began in economics, with experience spanning economic research, policy analysis, impact evaluation and development programmes. Over the years, he has worked with organisations including the International Monetary Fund (IMF), the Center for Effective Global Action (CEGA) at UC Berkeley, J-PAL Africa, TaRL Africa, the Pharo Foundation and the Navarra Center for International Development.
                  </p>
                  <p>
                    His work has included contributing to large-scale education research in Zambia, supporting economic research across East Africa, developing organisation-wide monitoring systems across four countries, and translating complex economic and research findings into practical insights for policymakers, institutions and businesses. He has also contributed to research on Kenya's economy, financial markets and development, and currently lectures in Development and Behavioural Economics at Strathmore University.
                  </p>
                  <p>
                    More recently, Prince has returned to a childhood passion: software development. The rapid advancement of artificial intelligence has opened up new possibilities, allowing him to combine his background in economics and education with the ability to design, build and scale digital products. Through Econsult Africa, he is personally building a growing portfolio of learning platforms and technology-driven products: Gĩkũyũ Online Classes, which is already available, with AI for Work, Economics Made Fun and Monitoring & Evaluation in development. His work also includes AI advisory, exploring how organisations can use artificial intelligence to improve the way they work.
                  </p>
                  <blockquote className="border-l-2 border-gold pl-5 py-1 text-foreground">
                    <p className="font-display font-semibold text-lg leading-snug mb-2">
                      At the heart of this journey is a simple combination: a teacher's instinct to make knowledge accessible and a technologist's curiosity to build new ways of delivering it.
                    </p>
                    <p className="text-muted-foreground">
                      Whether explaining economics, teaching a language or developing an AI-powered learning experience, Prince is interested in turning complex ideas into practical, engaging experiences that people can use.
                    </p>
                  </blockquote>
                  <p>
                    Prince holds a Master's degree in Economics and Finance from the University of Navarra in Spain, a MicroMasters in Data, Economics, and Design of Policy from MIT, and a Bachelor's degree in Financial Economics from Strathmore University.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {team.filter(m => !m.featured).map((member, i) => (
              <motion.div
                key={member.name}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={fadeUp} custom={i + 3}
                className="bg-background rounded-lg border border-border p-8 card-shadow"
              >
                {member.img ? (
                  <img src={member.img} alt={member.name} className="w-20 h-20 rounded-full object-cover mb-6" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                    <span className="font-display font-bold text-2xl text-primary">{member.initials}</span>
                  </div>
                )}
                <h3 className="font-display font-bold text-lg text-foreground mb-1">{member.name}</h3>
                <p className="text-sm text-accent font-medium mb-4">{member.role}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{member.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Advisory Board */}
      <section className="section-padding">
        <div className="container-page">
          <motion.p initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}
            className="font-mono text-xs text-gold uppercase tracking-widest mb-4">Advisory Board</motion.p>
          <motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}
            className="text-3xl md:text-4xl font-bold text-foreground mb-12">Strategic Advisors</motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                name: "Paolo Avitabile",
                role: "Advisory Board Member",
                img: paoloImg,
                bio: "Paolo Avitabile is a Senior Business Controller at Nestlé Italy with deep expertise in corporate finance, business controlling, and strategic operations. He has held roles spanning financial controlling, logistics, and the Health Science and Infant Nutrition division. His work at Nestlé included corporate sales strategy, circular economy initiatives, and cross-functional project delivery across European markets. Paolo holds a degree from the Universidad de Navarra, and a postgraduate master's degree in business. He brings to Econsult Africa's Advisory Board a practitioner's lens on multinational corporate strategy, financial analysis, and the operational dynamics of global consumer markets.",
              },
              {
                name: "Pedro Luis Zorzano Lázaro",
                role: "Advisory Board Member",
                img: pedroImg,
                bio: "Pedro Luis Zorzano Lázaro is a consultant at Nfq Advisory, Solutions & Outsourcing, a Madrid-based firm specializing in financial services consulting across banking, insurance, capital markets, and risk management. He holds a degree in Telecommunications Engineering and a Master's in Economics and Finance from the Universidad de Navarra. Pedro brings a distinctive cross-disciplinary profile that bridges technology, finance, and macroeconomic analysis — particularly valuable as the firm deepens its work at the intersection of global macro trends, trade architecture, and African economic strategy.",
              },
            ].map((advisor, i) => (
              <motion.div
                key={advisor.name}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={fadeUp} custom={i + 2}
                className="bg-background rounded-lg border border-border p-8 card-shadow"
              >
                <img src={advisor.img} alt={advisor.name} className="w-20 h-20 rounded-full object-cover mb-6" />
                <h3 className="font-display font-bold text-lg text-foreground mb-1">{advisor.name}</h3>
                <p className="text-sm text-accent font-medium mb-4">{advisor.role}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{advisor.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding bg-primary">
        <div className="container-page text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-6">Work with us.</h2>
          <p className="text-lg text-primary-foreground/70 mb-8 max-w-xl mx-auto">
            Whether you need a single report or an ongoing advisory relationship, we're ready to calibrate our intelligence to your strategic questions.
          </p>
          <Button variant="gold" size="lg" className="hover-sink" asChild>
            <Link to="/contact">Get in Touch <ArrowRight className="ml-1" /></Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
};

export default About;
