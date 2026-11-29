import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import CountUp from './CountUp';
import ColorBends from './ColorBends';
import './Hero.css';

const Hero = () => {
    return (
        <section id="home" className="hero-section">
            <ColorBends color="#e62114" />
            <div className="hero-overlay"></div>

            <div className="container hero-container">
                <motion.div
                    className="hero-content"
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                >
                    <div className="hero-eyebrow">
                        <span className="line"></span>
                        PORTFOLIO 2026
                    </div>
                    <div className="hero-badges">
                        <span className="badge"><CountUp to={5} duration={1.4} />x Hackathon Winner</span>
                        <span className="badge"><CountUp to={5} duration={1.4} />x Ideathon Winner</span>
                    </div>
                    <h1 className="hero-title">
                        <span className="text-light">WAYLEN</span><br />
                        <span className="text-bold">BARRETO</span>
                    </h1>
                    <p className="hero-subtitle">
                        Full-Stack Developer | AI Engineer | Freelancer | Engineering Student
                        <br />
                        Turning complex problems into high-performance solutions.
                    </p>

                    <div className="hero-actions">
                        <a href="#projects" className="btn-primary">
                            View Work <ArrowRight className="btn-icon" size={20} />
                        </a>
                        <a href="#contact" className="btn-outline">
                            Get in Touch
                        </a>
                    </div>
                </motion.div>

                {/* Massive Profile Image on the right */}
                <motion.div
                    className="hero-large-image-wrapper"
                    initial={{ scale: 0.9, opacity: 0, x: 50 }}
                    animate={{ scale: 1, opacity: 1, x: 0 }}
                    transition={{ duration: 1, delay: 0.4 }}
                >
                    <motion.img
                        src="/images/profile_pic.webp"
                        alt="Waylen Barreto"
                        className="hero-large-profile"
                        fetchPriority="high"
                        decoding="async"
                        whileHover={{ scale: 1.03 }}
                        transition={{ type: "spring", stiffness: 300 }}
                    />
                    <div className="racing-stripe primary"></div>
                    <div className="racing-stripe secondary"></div>
                </motion.div>
            </div>

            <motion.div
                className="scroll-indicator"
                animate={{ y: [0, 10, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
            >
                <a href="#about">
                    <ChevronDown size={32} color="var(--accent-red)" />
                </a>
            </motion.div>
        </section>
    );
};

export default Hero;
