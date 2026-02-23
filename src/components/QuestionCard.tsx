import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Question } from '../data/questions';

interface QuestionCardProps {
  question: Question;
  onAnswer: (isCorrect: boolean) => void;
  teamColor: 'blue' | 'red';
  disabled: boolean;
}

export default function QuestionCard({ question, onAnswer, teamColor, disabled }: QuestionCardProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Reset state when question changes
  useEffect(() => {
    setSelectedOption(null);
    setIsCorrect(null);
  }, [question]);

  const handleOptionClick = (option: string) => {
    if (disabled || selectedOption) return;

    setSelectedOption(option);
    const correct = option === question.correctAnswer;
    setIsCorrect(correct);
    
    // Delay slightly to show feedback before moving on
    setTimeout(() => {
      onAnswer(correct);
    }, 1000);
  };

  const getButtonClass = (option: string) => {
    let baseClass = "w-full py-3 px-4 rounded-xl font-medium text-right transition-all duration-200 border-2 ";
    
    if (selectedOption === option) {
      if (option === question.correctAnswer) {
        return baseClass + "bg-green-500 border-green-600 text-white shadow-lg scale-105";
      } else {
        return baseClass + "bg-red-500 border-red-600 text-white shadow-lg shake";
      }
    }

    if (selectedOption && option === question.correctAnswer) {
        return baseClass + "bg-green-500/50 border-green-400/50 text-white/80"; // Show correct answer if wrong one picked
    }

    if (disabled) {
        return baseClass + "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed";
    }

    // Default state
    const colorClass = teamColor === 'blue' 
      ? "bg-white border-blue-100 hover:border-blue-300 hover:bg-blue-50 text-slate-700" 
      : "bg-white border-red-100 hover:border-red-300 hover:bg-red-50 text-slate-700";

    return baseClass + colorClass + " shadow-sm hover:shadow-md active:scale-[0.98]";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      key={question.text} // Re-animate on new question
      className={`bg-white/90 backdrop-blur-sm p-6 rounded-3xl shadow-xl border-4 ${teamColor === 'blue' ? 'border-blue-200' : 'border-red-200'} w-full max-w-sm mx-auto`}
    >
      <div className={`text-center mb-6 p-4 rounded-2xl ${teamColor === 'blue' ? 'bg-blue-600' : 'bg-red-600'} text-white shadow-inner min-h-[100px] flex items-center justify-center`}>
        <h3 className="text-lg font-bold leading-relaxed" dir="rtl">{question.text}</h3>
      </div>

      <div className="space-y-3" dir="rtl">
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleOptionClick(option)}
            disabled={disabled || selectedOption !== null}
            className={getButtonClass(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </motion.div>
  );
}
