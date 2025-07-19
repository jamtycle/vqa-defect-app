import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  MobileStepper,
} from "@mui/material";

const placeholder = "/assets/placeholder-image.jpeg";

const tutorialSlides = [
  {
    image: "/assets/tutorial1.jpg",
    title: "Dashboard Overview",
    description:
      "This is your dashboard. Here you can quickly access process control, see days without defects, and view the latest images processed.",
  },
  {
    image: "/assets/tutorial2.jpg",
    title: "Start New Process",
    description:
      "Easily start a new process and monitor its progress. Select a process to view or add new ones from this page.",
  },
  {
    image: "/assets/tutorial3.jpg",
    title: "Process History",
    description:
      "Track all your past processes, filter by date or ID, and review results and details for every part and camera.",
  },
  {
    image: "/assets/tutorial4.jpg",
    title: "Interactive Features",
    description:
      "Hover over buttons throughout the application to see helpful tooltips. Some features are currently in development and will show 'Working on progress' when you hover over them.",
  },
];

interface TutorialModalProps {
  open: boolean;
  onClose: () => void;
}

const TutorialModal: React.FC<TutorialModalProps> = ({ open, onClose }) => {
  const [step, setStep] = useState(0);
  const maxSteps = tutorialSlides.length;

  const handleNext = () => setStep((prev) => Math.min(prev + 1, maxSteps - 1));
  const handleBack = () => setStep((prev) => Math.max(prev - 1, 0));
  const handleFinish = () => {
    setStep(0);
    onClose();
  };

  const { image, title, description } = tutorialSlides[step];

  return (
    <Dialog open={open} onClose={handleFinish} maxWidth="sm" fullWidth>
      <DialogContent sx={{ textAlign: "center", p: 4 }}>
        <img
          src={image}
          alt={title}
          style={{
            maxWidth: 520,
            width: "100%",
            borderRadius: 16,
            marginBottom: 32,
            boxShadow: "0 4px 24px rgba(0,0,0,0.10)",
          }}
        />
        <Typography variant="h4" fontWeight={700} gutterBottom sx={{ mb: 2 }}>
          {title}
        </Typography>
        <Typography variant="h6" color="textSecondary" sx={{ fontSize: 20 }}>
          {description}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ justifyContent: "space-between", px: 3, pb: 2 }}>
        <Button onClick={handleBack} disabled={step === 0}>
          Back
        </Button>
        <MobileStepper
          variant="dots"
          steps={maxSteps}
          position="static"
          activeStep={step}
          sx={{ flex: 1, justifyContent: "center", background: "none" }}
          nextButton={null}
          backButton={null}
        />
        {step < maxSteps - 1 ? (
          <Button onClick={handleNext} variant="contained">
            Next
          </Button>
        ) : (
          <Button onClick={handleFinish} variant="contained">
            Finish
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default TutorialModal;
