import { useState } from 'react';

export default function TutorialModal({ onClose, t }) {
  const [step, setStep] = useState(0);
  const tutorialSteps = [
    { title: t.tutorialFillTitle, text: t.tutorialFillText },
    { title: t.tutorialLogicTitle, text: t.tutorialLogicText },
    { title: t.tutorialFunTitle, text: t.tutorialFunText },
  ];
  const currentStep = tutorialSteps[step];
  const isLastStep = step === tutorialSteps.length - 1;

  const finish = () => {
    onClose();
  };

  return (
    <div className="tutorial-backdrop" role="presentation">
      <section
        className="tutorial-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tutorial-title"
      >
        <button type="button" className="tutorial-close" onClick={finish} aria-label={t.closeTutorial}>
          ×
        </button>

        <div className="sakura-character" aria-hidden="true">
          <span className="sakura-hair sakura-hair-left"></span>
          <span className="sakura-hair sakura-hair-right"></span>
          <span className="sakura-ear sakura-ear-left"></span>
          <span className="sakura-ear sakura-ear-right"></span>
          <span className="sakura-face">
            <span className="sakura-eye sakura-eye-left"></span>
            <span className="sakura-eye sakura-eye-right"></span>
            <span className="sakura-blush sakura-blush-left"></span>
            <span className="sakura-blush sakura-blush-right"></span>
            <span className="sakura-mouth"></span>
          </span>
          <span className="sakura-bow"></span>
        </div>

        <p className="tutorial-kicker">{t.sakuraGuide}</p>
        <h2 id="tutorial-title">{currentStep.title}</h2>
        <p className="tutorial-copy">{currentStep.text}</p>

        <div className="tutorial-progress" aria-label={`${t.step} ${step + 1} ${t.of} ${tutorialSteps.length}`}>
          {tutorialSteps.map((item, index) => (
            <span className={index === step ? 'tutorial-dot tutorial-dot-active' : 'tutorial-dot'} key={item.title}></span>
          ))}
        </div>

        <button type="button" className="tutorial-next" onClick={() => (isLastStep ? finish() : setStep(step + 1))}>
          {isLastStep ? t.startPlaying : t.next}
        </button>
        {!isLastStep && (
          <button type="button" className="tutorial-skip" onClick={finish}>
            {t.skipTutorial}
          </button>
        )}
      </section>
    </div>
  );
}
