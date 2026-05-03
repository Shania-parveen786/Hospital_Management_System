import React from "react";
import "./Biography.css";

const Biography = ({imageUrl}) => {
  return (
    <>
      <section className="about-section">
        <div className="about-bg">
          <div className="blob blob-1" />
          <div className="blob blob-2" />
          <div className="grid-overlay" />
        </div>

        <div className="about-container">
          <div className="about-media slide-in-left">
            <div className="media-frame">
              <img src={imageUrl} alt="who we are" />
              <div className="media-glow" />
            </div>
          </div>

          <div className="about-content slide-in-right">
            <p className="eyebrow">About ZeeCare</p>
            <h2 className="headline">Modern Care, Human Touch</h2>
            <p className="subtitle">
              We combine advanced technology with compassionate care to deliver
              seamless healthcare experiences for every patient.
            </p>

            <div className="feature-rows">
              <div className="feature-card">
                <div className="feature-badge">01</div>
                <div>
                  <h3>Expert Team</h3>
                  <p>
                    Board-certified specialists across key departments providing
                    evidence-based treatment.
                  </p>
                </div>
              </div>

              <div className="feature-card">
                <div className="feature-badge">02</div>
                <div>
                  <h3>Smart Scheduling</h3>
                  <p>
                    Real-time telemedicine and in-clinic appointments tailored to
                    your routine.
                  </p>
                </div>
              </div>

              <div className="feature-card">
                <div className="feature-badge">03</div>
                <div>
                  <h3>AI Assistance</h3>
                  <p>
                    Secure AI assistant to help with queries, triage, and follow-ups
                    24/7.
                  </p>
                </div>
              </div>
            </div>

            <div className="about-cta fade-in-up">
              <a className="btn btn-primary" href="/appointment">Book an Appointment</a>
              <a className="btn btn-secondary" href="/consult">Start Tele-Consult</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Biography;
