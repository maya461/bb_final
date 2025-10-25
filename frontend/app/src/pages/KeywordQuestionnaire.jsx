// src/components/KeywordQuestionnaire.jsx
import React, { useState } from "react";
import "./questionnaire.css";

const KEYWORD_QUESTIONS = {
  sde: {
    title: "Software Development Engineer Path",
    questions: [
      {
        id: 1,
        question: "What's your current coding proficiency level?",
        options: [
          { value: "beginner", label: "Beginner - Just starting out" },
          { value: "intermediate", label: "Intermediate - Know 1-2 languages" },
          { value: "advanced", label: "Advanced - Multiple projects completed" },
          { value: "expert", label: "Expert - Production experience" }
        ]
      },
      {
        id: 2,
        question: "Which area interests you most?",
        options: [
          { value: "frontend", label: "Frontend Development" },
          { value: "backend", label: "Backend Development" },
          { value: "fullstack", label: "Full Stack Development" },
          { value: "mobile", label: "Mobile Development" }
        ]
      },
      {
        id: 3,
        question: "How much time can you dedicate to learning daily?",
        options: [
          { value: "1hr", label: "Less than 1 hour" },
          { value: "2hr", label: "1-2 hours" },
          { value: "3hr", label: "2-4 hours" },
          { value: "4hr", label: "4+ hours" }
        ]
      },
      {
        id: 4,
        question: "What's your target timeline for being job-ready?",
        options: [
          { value: "3months", label: "3 months" },
          { value: "6months", label: "6 months" },
          { value: "1year", label: "1 year" },
          { value: "flexible", label: "Flexible timeline" }
        ]
      }
    ]
  },
  internship: {
    title: "Internship Preparation Path",
    questions: [
      {
        id: 1,
        question: "When are you planning to apply for internships?",
        options: [
          { value: "immediately", label: "Immediately" },
          { value: "1month", label: "Within 1 month" },
          { value: "3months", label: "In 2-3 months" },
          { value: "6months", label: "6+ months away" }
        ]
      },
      {
        id: 2,
        question: "Which domain interests you for internships?",
        options: [
          { value: "software", label: "Software Development" },
          { value: "data", label: "Data Science/Analytics" },
          { value: "product", label: "Product Management" },
          { value: "research", label: "Research & Development" }
        ]
      },
      {
        id: 3,
        question: "Do you have any prior internship experience?",
        options: [
          { value: "none", label: "No experience" },
          { value: "one", label: "1 internship" },
          { value: "multiple", label: "2+ internships" },
          { value: "freelance", label: "Freelance/Project work" }
        ]
      },
      {
        id: 4,
        question: "What's your main focus area?",
        options: [
          { value: "resume", label: "Building a strong resume" },
          { value: "skills", label: "Developing technical skills" },
          { value: "networking", label: "Networking & referrals" },
          { value: "interview", label: "Interview preparation" }
        ]
      }
    ]
  },
  "data science": {
    title: "Data Science Career Path",
    questions: [
      {
        id: 1,
        question: "What's your background in mathematics/statistics?",
        options: [
          { value: "basic", label: "Basic understanding" },
          { value: "intermediate", label: "College-level courses" },
          { value: "advanced", label: "Strong mathematical foundation" },
          { value: "expert", label: "Advanced degree in math/stats" }
        ]
      },
      {
        id: 2,
        question: "Which tools are you familiar with?",
        options: [
          { value: "none", label: "None yet" },
          { value: "python", label: "Python basics" },
          { value: "ml", label: "Python + ML libraries" },
          { value: "all", label: "Python, R, SQL, ML frameworks" }
        ]
      },
      {
        id: 3,
        question: "What aspect of data science interests you most?",
        options: [
          { value: "analysis", label: "Data Analysis & Visualization" },
          { value: "ml", label: "Machine Learning" },
          { value: "ai", label: "Deep Learning/AI" },
          { value: "engineering", label: "Data Engineering" }
        ]
      },
      {
        id: 4,
        question: "Have you worked on any data projects?",
        options: [
          { value: "none", label: "No projects yet" },
          { value: "academic", label: "Academic projects only" },
          { value: "personal", label: "Personal projects" },
          { value: "professional", label: "Professional experience" }
        ]
      }
    ]
  },
  "machine learning": {
    title: "Machine Learning Specialization",
    questions: [
      {
        id: 1,
        question: "Your current ML knowledge level?",
        options: [
          { value: "beginner", label: "Just heard about it" },
          { value: "basic", label: "Understand basic concepts" },
          { value: "intermediate", label: "Built simple ML models" },
          { value: "advanced", label: "Advanced ML/DL projects" }
        ]
      },
      {
        id: 2,
        question: "Programming proficiency in Python?",
        options: [
          { value: "none", label: "New to Python" },
          { value: "basic", label: "Basic Python" },
          { value: "intermediate", label: "Comfortable with Python" },
          { value: "advanced", label: "Expert-level Python" }
        ]
      },
      {
        id: 3,
        question: "Which ML area interests you?",
        options: [
          { value: "supervised", label: "Supervised Learning" },
          { value: "unsupervised", label: "Unsupervised Learning" },
          { value: "deep", label: "Deep Learning/Neural Networks" },
          { value: "nlp", label: "NLP/Computer Vision" }
        ]
      },
      {
        id: 4,
        question: "Your learning preference?",
        options: [
          { value: "theory", label: "Theory-heavy approach" },
          { value: "practical", label: "Hands-on projects" },
          { value: "balanced", label: "Mix of both" },
          { value: "research", label: "Research-oriented" }
        ]
      }
    ]
  },
  "web development": {
    title: "Web Development Career Path",
    questions: [
      {
        id: 1,
        question: "Your web development experience?",
        options: [
          { value: "none", label: "Complete beginner" },
          { value: "html", label: "Know HTML/CSS" },
          { value: "js", label: "HTML/CSS/JavaScript" },
          { value: "framework", label: "Framework experience" }
        ]
      },
      {
        id: 2,
        question: "Frontend or Backend focus?",
        options: [
          { value: "frontend", label: "Frontend only" },
          { value: "backend", label: "Backend only" },
          { value: "fullstack", label: "Full Stack" },
          { value: "undecided", label: "Still exploring" }
        ]
      },
      {
        id: 3,
        question: "Which framework interests you?",
        options: [
          { value: "react", label: "React" },
          { value: "vue", label: "Vue.js" },
          { value: "angular", label: "Angular" },
          { value: "other", label: "Others/Multiple" }
        ]
      },
      {
        id: 4,
        question: "Portfolio status?",
        options: [
          { value: "none", label: "No projects yet" },
          { value: "learning", label: "Learning projects only" },
          { value: "few", label: "2-3 projects" },
          { value: "strong", label: "Strong portfolio" }
        ]
      }
    ]
  },
  react: {
    title: "React Development Path",
    questions: [
      {
        id: 1,
        question: "JavaScript proficiency?",
        options: [
          { value: "beginner", label: "Basic JavaScript" },
          { value: "intermediate", label: "ES6+ comfortable" },
          { value: "advanced", label: "Advanced JS patterns" },
          { value: "expert", label: "JavaScript expert" }
        ]
      },
      {
        id: 2,
        question: "React experience level?",
        options: [
          { value: "none", label: "Never used React" },
          { value: "beginner", label: "Basic components" },
          { value: "intermediate", label: "Hooks & state management" },
          { value: "advanced", label: "Advanced patterns" }
        ]
      },
      {
        id: 3,
        question: "What do you want to build?",
        options: [
          { value: "spa", label: "Single Page Applications" },
          { value: "ecommerce", label: "E-commerce sites" },
          { value: "dashboard", label: "Dashboards/Admin panels" },
          { value: "mobile", label: "React Native apps" }
        ]
      },
      {
        id: 4,
        question: "Learning goal?",
        options: [
          { value: "basics", label: "Learn basics" },
          { value: "job", label: "Get a React job" },
          { value: "freelance", label: "Freelance projects" },
          { value: "master", label: "Become React expert" }
        ]
      }
    ]
  },
  python: {
    title: "Python Programming Path",
    questions: [
      {
        id: 1,
        question: "Programming experience?",
        options: [
          { value: "none", label: "First programming language" },
          { value: "some", label: "Know another language" },
          { value: "basic", label: "Basic Python" },
          { value: "advanced", label: "Experienced programmer" }
        ]
      },
      {
        id: 2,
        question: "What interests you in Python?",
        options: [
          { value: "webdev", label: "Web Development (Django/Flask)" },
          { value: "data", label: "Data Analysis" },
          { value: "ml", label: "Machine Learning" },
          { value: "automation", label: "Automation/Scripting" }
        ]
      },
      {
        id: 3,
        question: "Current Python knowledge?",
        options: [
          { value: "syntax", label: "Basic syntax" },
          { value: "oop", label: "OOP concepts" },
          { value: "libraries", label: "Popular libraries" },
          { value: "advanced", label: "Advanced Python" }
        ]
      },
      {
        id: 4,
        question: "Learning approach?",
        options: [
          { value: "tutorial", label: "Following tutorials" },
          { value: "project", label: "Building projects" },
          { value: "course", label: "Structured course" },
          { value: "practice", label: "Coding challenges" }
        ]
      }
    ]
  },
  placement: {
    title: "Campus Placement Preparation",
    questions: [
      {
        id: 1,
        question: "When are your placements?",
        options: [
          { value: "1month", label: "Within 1 month" },
          { value: "3months", label: "2-3 months" },
          { value: "6months", label: "4-6 months" },
          { value: "1year", label: "6+ months" }
        ]
      },
      {
        id: 2,
        question: "DSA preparation status?",
        options: [
          { value: "beginner", label: "Just starting" },
          { value: "learning", label: "Learning basics" },
          { value: "practicing", label: "Regular practice" },
          { value: "advanced", label: "Solving hard problems" }
        ]
      },
      {
        id: 3,
        question: "Resume & projects?",
        options: [
          { value: "none", label: "Need to create resume" },
          { value: "basic", label: "Basic resume, no projects" },
          { value: "some", label: "Resume + 1-2 projects" },
          { value: "strong", label: "Strong resume & portfolio" }
        ]
      },
      {
        id: 4,
        question: "Target companies?",
        options: [
          { value: "any", label: "Any company" },
          { value: "service", label: "Service-based companies" },
          { value: "product", label: "Product-based companies" },
          { value: "dream", label: "Top-tier (FAANG-level)" }
        ]
      }
    ]
  },
  interview: {
    title: "Interview Preparation Guide",
    questions: [
      {
        id: 1,
        question: "Interview timeline?",
        options: [
          { value: "urgent", label: "Interview scheduled" },
          { value: "soon", label: "Applying now" },
          { value: "month", label: "In 1-2 months" },
          { value: "preparing", label: "General preparation" }
        ]
      },
      {
        id: 2,
        question: "Interview type?",
        options: [
          { value: "coding", label: "Coding interviews" },
          { value: "system", label: "System design" },
          { value: "behavioral", label: "Behavioral/HR" },
          { value: "all", label: "All rounds" }
        ]
      },
      {
        id: 3,
        question: "Coding practice level?",
        options: [
          { value: "none", label: "Haven't started" },
          { value: "easy", label: "Easy problems" },
          { value: "medium", label: "Easy-Medium problems" },
          { value: "hard", label: "Medium-Hard problems" }
        ]
      },
      {
        id: 4,
        question: "Mock interview experience?",
        options: [
          { value: "none", label: "No mock interviews" },
          { value: "few", label: "1-2 mock interviews" },
          { value: "regular", label: "Regular practice" },
          { value: "experienced", label: "Many real interviews" }
        ]
      }
    ]
  },
  project: {
    title: "Project Building Guide",
    questions: [
      {
        id: 1,
        question: "Current project portfolio?",
        options: [
          { value: "none", label: "No projects yet" },
          { value: "academic", label: "Only academic projects" },
          { value: "few", label: "2-3 personal projects" },
          { value: "many", label: "Strong portfolio" }
        ]
      },
      {
        id: 2,
        question: "What type of projects?",
        options: [
          { value: "web", label: "Web applications" },
          { value: "mobile", label: "Mobile apps" },
          { value: "ml", label: "ML/Data Science" },
          { value: "mixed", label: "Mixed/Multiple domains" }
        ]
      },
      {
        id: 3,
        question: "GitHub presence?",
        options: [
          { value: "none", label: "No GitHub" },
          { value: "basic", label: "Account exists" },
          { value: "active", label: "Some repositories" },
          { value: "strong", label: "Active with good projects" }
        ]
      },
      {
        id: 4,
        question: "What's your goal?",
        options: [
          { value: "learn", label: "Learn new technology" },
          { value: "resume", label: "Build resume" },
          { value: "portfolio", label: "Create portfolio" },
          { value: "deploy", label: "Deploy production apps" }
        ]
      }
    ]
  }
};

const SUGGESTIONS = {
  sde: {
    beginner: "Start with fundamentals: Learn one programming language thoroughly (Python/Java recommended). Focus on basic DSA, build 2-3 small projects. Join coding platforms like LeetCode/HackerRank.",
    intermediate: "Strengthen DSA (Arrays, Strings, Linked Lists, Trees). Build 2-3 medium projects. Start applying for internships. Practice on LeetCode/GeeksforGeeks daily.",
    advanced: "Focus on advanced DSA and system design. Build impressive projects with deployment. Target product-based companies. Practice mock interviews.",
    expert: "Prepare for senior roles. Master system design, advanced algorithms. Contribute to open source. Network with industry professionals."
  },
  internship: {
    immediately: "Polish resume NOW. Apply to multiple companies. Prepare elevator pitch. Practice common interview questions. Leverage LinkedIn and college placement cell.",
    "1month": "Update resume, add projects. Start networking on LinkedIn. Prepare for technical + HR rounds. Practice coding on HackerRank. Research target companies.",
    "3months": "Build 2-3 strong projects. Learn in-demand skills. Create portfolio website. Start networking. Practice DSA regularly. Attend webinars/workshops.",
    "6months": "Perfect time to build strong foundation. Learn new tech stack. Build impressive projects. Contribute to open source. Network actively. Prepare thoroughly."
  },
  "data science": {
    basic: "Start with Python basics and statistics fundamentals. Take online courses (Coursera/edX). Work on Kaggle beginner projects. Learn pandas, numpy, matplotlib.",
    intermediate: "Deep dive into ML algorithms. Complete Andrew Ng's ML course. Work on 2-3 data projects. Learn SQL. Practice on Kaggle competitions.",
    advanced: "Master deep learning frameworks (TensorFlow/PyTorch). Work on complex projects. Publish on GitHub. Write blog posts. Contribute to research papers.",
    expert: "Focus on specialization (NLP/Computer Vision/RL). Build production-level projects. Network with data scientists. Target top companies. Prepare case studies."
  },
  "machine learning": {
    beginner: "Learn Python first. Understand basic statistics. Take Andrew Ng's ML course. Start with simple projects. Learn scikit-learn basics.",
    basic: "Study ML algorithms in depth. Implement algorithms from scratch. Work on Kaggle datasets. Learn feature engineering. Build 2-3 ML projects.",
    intermediate: "Master deep learning. Learn PyTorch/TensorFlow. Work on complex problems. Participate in Kaggle competitions. Build end-to-end ML pipelines.",
    advanced: "Research papers implementation. Specialize in domain (NLP/CV/RL). Deploy ML models. Contribute to open source. Target ML engineer roles."
  },
  "web development": {
    none: "Start with HTML/CSS basics. Build simple static websites. Learn JavaScript fundamentals. Use FreeCodeCamp. Practice daily.",
    html: "Master JavaScript (ES6+). Learn DOM manipulation. Build interactive websites. Start with simple projects. Learn Git/GitHub.",
    js: "Choose framework (React recommended). Build 3-4 projects. Learn backend basics (Node.js). Deploy projects online. Create portfolio.",
    framework: "Master chosen framework. Learn state management. Build full-stack projects. Study system design. Apply for jobs/internships."
  },
  react: {
    beginner: "Master JavaScript ES6+ first. Learn React basics (components, props, state). Follow official React docs. Build simple projects.",
    intermediate: "Master Hooks (useState, useEffect, custom hooks). Learn Redux/Context API. Build medium complexity apps. Deploy on Vercel/Netlify.",
    advanced: "Learn Next.js. Master performance optimization. Implement complex patterns. Build production-ready apps. Contribute to open source.",
    expert: "Focus on architecture. Learn micro-frontends. Master testing. Mentor others. Target senior roles. Build your own library."
  },
  python: {
    none: "Start with Python basics. Use Codecademy/Python.org tutorials. Practice syntax daily. Build simple projects (calculator, games).",
    some: "Learn Python-specific features. Practice with small projects. Choose specialization (web/data/ML). Join Python communities.",
    basic: "Master OOP in Python. Learn popular libraries. Build domain-specific projects. Practice on LeetCode. Read Python documentation.",
    advanced: "Master advanced concepts. Contribute to open source. Build complex applications. Learn design patterns. Target senior roles."
  },
  placement: {
    "1month": "URGENT MODE: Focus on DSA basics. Practice easy-medium problems. Polish resume. Prepare HR questions. Do mock interviews daily.",
    "3months": "Solid preparation: Complete DSA course. Solve 200+ problems. Build 2 projects. Prepare aptitude. Practice group discussions.",
    "6months": "Strong foundation: Master DSA concepts. Solve 300+ problems. Build impressive projects. Learn system design basics. Network actively.",
    "1year": "Perfect timeline: Complete mastery of DSA. Build strong portfolio. Contribute to open source. Prepare all rounds thoroughly. Target dream companies."
  },
  interview: {
    urgent: "Focus mode: Review DSA basics. Practice mock interviews. Prepare STAR answers. Research company. Review your resume thoroughly.",
    soon: "Intensive prep: Solve 50+ medium problems. Practice behavioral questions. Do mock interviews. Study company values. Polish your stories.",
    month: "Comprehensive prep: Master DSA. Solve 100+ problems. Prepare system design. Practice behavioral. Do multiple mocks.",
    preparing: "Build foundation: Learn DSA systematically. Practice regularly. Build projects. Prepare behavioral stories. Join interview prep groups."
  },
  project: {
    none: "Start simple: Build a todo app. Create portfolio website. Learn Git/GitHub. Deploy on free platforms. Document everything.",
    academic: "Convert academic to personal: Add features to existing projects. Deploy them online. Write good README. Add to portfolio.",
    few: "Quality over quantity: Refactor existing projects. Add testing. Improve documentation. Deploy professionally. Showcase well.",
    many: "Showcase effectively: Create impressive portfolio site. Write blog posts. Make demo videos. Share on LinkedIn. Contribute to open source."
  }
};

export default function KeywordQuestionnaire({ keyword, onClose }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);

  const keywordData = KEYWORD_QUESTIONS[keyword.toLowerCase()];

  if (!keywordData) {
    return (
      <div className="questionnaire-modal">
        <div className="questionnaire-content">
          <button className="close-btn" onClick={onClose}>✕</button>
          <h2>Questionnaire not available for this keyword</h2>
          <p>Available keywords: SDE, Internship, Data Science, Machine Learning, Web Development, React, Python, Placement, Interview, Project</p>
        </div>
      </div>
    );
  }

  const handleAnswer = (questionId, value) => {
    setAnswers({ ...answers, [questionId]: value });
    
    if (currentQuestion < keywordData.questions.length - 1) {
      setTimeout(() => setCurrentQuestion(currentQuestion + 1), 300);
    } else {
      setTimeout(() => setShowResult(true), 300);
    }
  };

  const generateSuggestion = () => {
    const firstAnswer = answers[1];
    const suggestions = SUGGESTIONS[keyword.toLowerCase()];
    
    if (suggestions && suggestions[firstAnswer]) {
      return suggestions[firstAnswer];
    }
    
    return `Based on your answers, focus on building a strong foundation in ${keyword}. Practice regularly, build projects, and stay consistent with your learning.`;
  };

  const reset = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setShowResult(false);
  };

  if (showResult) {
    return (
      <div className="questionnaire-modal">
        <div className="questionnaire-content">
          <button className="close-btn" onClick={onClose}>✕</button>
          <div className="result-container">
            <h2>🎯 Your Personalized Roadmap</h2>
            <div className="result-box">
              <h3>{keywordData.title}</h3>
              <p className="suggestion">{generateSuggestion()}</p>
              
              <div className="next-steps">
                <h4>📋 Quick Action Items:</h4>
                <ul>
                  <li>Set daily learning goals and track progress</li>
                  <li>Join relevant communities and forums</li>
                  <li>Build projects to apply your learning</li>
                  <li>Network with people in this field</li>
                  <li>Stay updated with latest trends</li>
                </ul>
              </div>

              <div className="resources">
                <h4>🔗 Recommended Resources:</h4>
                <ul>
                  <li>Official documentation and tutorials</li>
                  <li>YouTube channels for visual learning</li>
                  <li>Online courses (Coursera, Udemy, edX)</li>
                  <li>Practice platforms (LeetCode, HackerRank)</li>
                  <li>Community forums (Reddit, Stack Overflow)</li>
                </ul>
              </div>
            </div>
            
            <div className="result-actions">
              <button className="btn-secondary" onClick={reset}>Retake Quiz</button>
              <button className="btn-primary" onClick={onClose}>Got it!</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const question = keywordData.questions[currentQuestion];

  return (
    <div className="questionnaire-modal">
      <div className="questionnaire-content">
        <button className="close-btn" onClick={onClose}>✕</button>
        
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${((currentQuestion + 1) / keywordData.questions.length) * 100}%` }}
          />
        </div>

        <div className="question-container">
          <h2>{keywordData.title}</h2>
          <p className="question-number">Question {currentQuestion + 1} of {keywordData.questions.length}</p>
          <h3 className="question-text">{question.question}</h3>

          <div className="options-container">
            {question.options.map((option) => (
              <button
                key={option.value}
                className={`option-btn ${answers[question.id] === option.value ? 'selected' : ''}`}
                onClick={() => handleAnswer(question.id, option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}