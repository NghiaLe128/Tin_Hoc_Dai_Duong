document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const message = document.getElementById('message');
  const loginPage = document.getElementById('loginPage');
  const homePage = document.getElementById('homePage');
  const logoutBtn = document.getElementById('logoutBtn');
  const welcomeMessage = document.getElementById('welcomeMessage');
  const userDetails = document.getElementById('userDetails');

  // Modal elements
  const optionsModal = document.getElementById('optionsModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalDescription = document.getElementById('modalDescription');
  const closeModal = document.getElementById('closeModal');

  // Quiz selection modal elements
  const quizSelectionModal = document.getElementById('quizSelectionModal');
  const quizSelectionTitle = document.getElementById('quizSelectionTitle');
  const quizSelectionDescription = document.getElementById('quizSelectionDescription');
  const closeQuizSelection = document.getElementById('closeQuizSelection');
  const quizList = document.getElementById('quizList');

  // Quiz interface elements
  const quizContainer = document.getElementById('quizContainer');
  const quizTitle = document.getElementById('quizTitle');
  const questionCounter = document.getElementById('questionCounter');
  const progressFill = document.getElementById('progressFill');
  const questionContainer = document.getElementById('questionContainer');
  const submitAnswer = document.getElementById('submitAnswer');
  const nextQuestion = document.getElementById('nextQuestion');
  const restartQuiz = document.getElementById('restartQuiz');
  const quitQuiz = document.getElementById('quitQuiz');

  // Custom confirmation modal elements
  const confirmationModal = document.getElementById('confirmationModal');
  const confirmationIcon = document.getElementById('confirmationIcon');
  const confirmationTitle = document.getElementById('confirmationTitle');
  const confirmationMessage = document.getElementById('confirmationMessage');
  const cancelConfirmation = document.getElementById('cancelConfirmation');
  const confirmConfirmation = document.getElementById('confirmConfirmation');

  // Custom alert modal elements
  const alertModal = document.getElementById('alertModal');
  const alertIcon = document.getElementById('alertIcon');
  const alertTitle = document.getElementById('alertTitle');
  const alertMessage = document.getElementById('alertMessage');
  const closeAlert = document.getElementById('closeAlert');

  // Global quiz state
  let quizData = null;
  let currentQuiz = null;
  let currentQuestionIndex = 0;
  let quizMode = '';
  let userAnswers = [];
  let selectedLevel = '';

  // Custom confirmation callback
  let confirmationCallback = null;

  // Load quiz data
  async function loadQuizData(level = null) {
    try {
      const dataFile = level ? `data${level}.json` : 'data1.json';
      const response = await fetch(dataFile);
      quizData = await response.json();
    } catch (error) {
      console.error('Error loading quiz data:', error);
      showAlert('Lỗi', 'Không thể tải dữ liệu câu hỏi. Vui lòng thử lại sau.', 'error');
    }
  }

  // Custom confirmation modal function
  function showConfirmation(title, message, icon = '⚠️', isDanger = false) {
    return new Promise((resolve) => {
      confirmationTitle.textContent = title;
      confirmationMessage.textContent = message;
      confirmationIcon.textContent = icon;
      confirmConfirmation.classList.toggle('danger', isDanger);

      confirmationCallback = resolve;
      confirmationModal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    });
  }

  function hideConfirmationModal() {
    confirmationModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    confirmationCallback = null;
  }

  // Custom alert modal function
  function showAlert(title, message, type = 'info') {
    const icons = {
      info: 'ℹ️',
      warning: '⚠️',
      error: '❌',
      success: '✅'
    };

    alertTitle.textContent = title;
    alertMessage.textContent = message;
    alertIcon.textContent = icons[type] || icons.info;

    // Remove existing type classes
    alertModal.classList.remove('warning', 'error', 'success');
    if (type !== 'info') {
      alertModal.classList.add(type);
    }

    alertModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function hideAlertModal() {
    alertModal.style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  // Event listeners for custom modals
  cancelConfirmation.addEventListener('click', () => {
    if (confirmationCallback) {
      confirmationCallback(false);
    }
    hideConfirmationModal();
  });

  confirmConfirmation.addEventListener('click', () => {
    if (confirmationCallback) {
      confirmationCallback(true);
    }
    hideConfirmationModal();
  });

  closeAlert.addEventListener('click', hideAlertModal);

  // Close modals when clicking overlay
  confirmationModal.addEventListener('click', (e) => {
    if (e.target === confirmationModal) {
      if (confirmationCallback) {
        confirmationCallback(false);
      }
      hideConfirmationModal();
    }
  });

  alertModal.addEventListener('click', (e) => {
    if (e.target === alertModal) {
      hideAlertModal();
    }
  });

  // Login form submission
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = {
      code: document.getElementById('code').value,
      fullName: document.getElementById('fullName').value,
      class: document.getElementById('class').value,
      school: document.getElementById('school').value
    };

    console.log('Login data:', formData);
    
    message.textContent = `Xin chào ${formData.fullName}! Đang chuyển hướng...`;
    message.style.color = '#28a745';
    message.classList.add('show');
    
    localStorage.setItem('userData', JSON.stringify(formData));
    
    setTimeout(() => {
      showHomePage(formData);
    }, 1500);
  });

  // Logout functionality
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('userData');
    showLoginPage();
  });

  // Level card clicks
  const levelCards = document.querySelectorAll('.level-card');
  levelCards.forEach(card => {
    card.addEventListener('click', async function() {
      const level = this.dataset.level;
      const levelNames = {
        '1': 'Cơ bản',
        '2': 'Trung cấp',
        '3': 'Nâng cao'
      };

      selectedLevel = level;
      await loadQuizData(level);
      showModal(`IC3 GS6 Level ${level} - ${levelNames[level]}`,
                `Chọn hoạt động cho Level ${level} - ${levelNames[level]}:`);
    });
  });

  // Level button clicks
  const levelButtons = document.querySelectorAll('.level-btn');
  levelButtons.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const card = btn.closest('.level-card');
      const level = card.dataset.level;
      const levelNames = {
        '1': 'Cơ bản',
        '2': 'Trung cấp',
        '3': 'Nâng cao'
      };

      selectedLevel = level;
      await loadQuizData(level);
      showModal(`IC3 GS6 Level ${level} - ${levelNames[level]}`,
                `Chọn hoạt động cho Level ${level} - ${levelNames[level]}:`);
    });
  });

  // Close modal when clicking close button
  closeModal.addEventListener('click', hideModal);

  // Close modal when clicking overlay
  optionsModal.addEventListener('click', (e) => {
    if (e.target === optionsModal) {
      hideModal();
    }
  });

  // Close quiz selection modal
  closeQuizSelection.addEventListener('click', hideQuizSelectionModal);
  quizSelectionModal.addEventListener('click', (e) => {
    if (e.target === quizSelectionModal) {
      hideQuizSelectionModal();
    }
  });

  // Option card clicks
  const optionCards = document.querySelectorAll('.option-card');
  optionCards.forEach(card => {
    card.addEventListener('click', function() {
      const option = this.dataset.option;
      handleOptionSelection(option);
    });
  });

  // Option button clicks
  const optionButtons = document.querySelectorAll('.option-btn');
  optionButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.option-card');
      const option = card.dataset.option;
      handleOptionSelection(option);
    });
  });

  // Quiz interface buttons
  quitQuiz.addEventListener('click', async () => {
    const answeredCount = userAnswers.filter(answer => answer && answer.length > 0).length;
    const totalCount = currentQuiz.questions.length;
    const unansweredCount = totalCount - answeredCount;
    
    const confirmed = await showConfirmation(
      'Xác nhận thoát',
      `Bạn có chắc muốn thoát khỏi bài làm?\nĐã trả lời ${answeredCount}/${totalCount} câu.\n${unansweredCount > 0 ? `${unansweredCount} câu chưa làm sẽ được tính 0 điểm.` : ''}`,
      '🚪',
      true
    );
    if (confirmed) {
      showQuizResults();
    }
  });

  submitAnswer.addEventListener('click', submitCurrentAnswer);
  nextQuestion.addEventListener('click', loadNextQuestion);
  restartQuiz.addEventListener('click', restartCurrentQuiz);

  // Functions to show/hide pages
  function showHomePage(userData) {
    loginPage.style.display = 'none';
    homePage.style.display = 'block';
    
    welcomeMessage.textContent = `Chào mừng, ${userData.fullName}!`;
    userDetails.textContent = `Lớp: ${userData.class} | Trường: ${userData.school}`;
  }

  function showLoginPage() {
    homePage.style.display = 'none';
    quizContainer.style.display = 'none';
    loginPage.style.display = 'block';
    
    loginForm.reset();
    message.textContent = '';
    message.classList.remove('show');
  }

  // Modal functions
  function showModal(title, description) {
    modalTitle.textContent = title;
    modalDescription.textContent = description;
    optionsModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function hideModal() {
    optionsModal.style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  function showQuizSelectionModal(title, description) {
    quizSelectionTitle.textContent = title;
    quizSelectionDescription.textContent = description;
    quizSelectionModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function hideQuizSelectionModal() {
    quizSelectionModal.style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  function hideQuizInterface() {
    quizContainer.style.display = 'none';
    document.body.style.overflow = 'auto';
    resetQuizState();
  }

  // Handle option selection
  function handleOptionSelection(option) {
    quizMode = option;
    hideModal();
    
    if (option === 'practice') {
      // Practice mode: start immediately with random questions from all quizzes
      setTimeout(() => {
        startPracticeMode();
      }, 300);
    } else {
      // Training and Testing modes: show quiz selection
      setTimeout(() => {
        showQuizSelection();
      }, 300);
    }
  }

  // Show quiz selection
  function showQuizSelection() {
    if (!quizData) {
      showAlert('Lỗi', 'Dữ liệu câu hỏi chưa được tải. Vui lòng tải lại trang.', 'error');
      return;
    }

    const modeText = quizMode === 'training' ? 'học tập' : 'kiểm tra';
    showQuizSelectionModal(
      `Chọn bộ câu hỏi để ${modeText}`,
      `Chọn một bộ câu hỏi để bắt đầu ${modeText}:`
    );

    // Clear existing quiz list
    quizList.innerHTML = '';

    // Quiz icons based on subject
    const quizIcons = {
      'Tin học văn phòng': '💻',
      'Công nghệ thông tin': '🖥️',
      'Internet': '🌐',
      'An ninh mạng': '🔒',
      'default': '📚'
    };

    // Add quiz items
    quizData.quizzes.forEach(quiz => {
      const quizItem = document.createElement('div');
      quizItem.className = 'quiz-item';
      const icon = quizIcons[quiz.subject] || quizIcons['default'];
      quizItem.innerHTML = `
        <div class="quiz-icon">${icon}</div>
        <h4>${quiz.title}</h4>
        <p>${quiz.description}</p>
        <div class="quiz-meta">
          <span>📚 ${quiz.subject}</span>
          <span>📖 Lớp ${quiz.grade}</span>
          <span>📝 ${quiz.questions.length} câu hỏi</span>
        </div>
        <button class="start-btn">Bắt đầu</button>
      `;
      
      quizItem.addEventListener('click', (e) => {
        // Prevent click if clicking on the button directly (button has its own handler)
        if (e.target.classList.contains('start-btn')) {
          selectQuiz(quiz);
        } else {
          selectQuiz(quiz);
        }
      });
      
      quizList.appendChild(quizItem);
    });
  }

  // Select quiz and start
  function selectQuiz(quiz) {
    hideQuizSelectionModal();
    currentQuiz = quiz;
    startQuiz();
  }

  // Start practice mode (45 random questions from all quizzes)
  function startPracticeMode() {
    if (!quizData) {
      showAlert('Lỗi', 'Dữ liệu câu hỏi chưa được tải. Vui lòng tải lại trang.', 'error');
      return;
    }

    // Collect all questions from all quizzes
    const allQuestions = [];
    quizData.quizzes.forEach(quiz => {
      quiz.questions.forEach(question => {
        allQuestions.push({
          ...question,
          sourceQuiz: quiz
        });
      });
    });

    // Randomly select 45 questions (or all if less than 45)
    const shuffled = allQuestions.sort(() => 0.5 - Math.random());
    const selectedQuestions = shuffled.slice(0, Math.min(45, allQuestions.length));

    // Create a temporary quiz object
    currentQuiz = {
      quizId: 'practice_mix',
      title: 'Thi thử 45 câu (Ngẫu nhiên)',
      subject: 'Tổng hợp',
      grade: 'Mixed',
      category: 'Practice',
      description: 'Bài thi thử ngẫu nhiên từ tất cả các bộ câu hỏi',
      questions: selectedQuestions
    };

    startQuiz();
  }

  // Start quiz
  function startQuiz() {
    hideModal();
    hideQuizSelectionModal();
    
    // Initialize quiz state
    currentQuestionIndex = 0;
    userAnswers = [];
    
    // Shuffle questions if needed (for testing and practice modes)
    if (quizMode === 'testing' || quizMode === 'practice') {
      currentQuiz.questions = shuffleArray([...currentQuiz.questions]);
    }
    
    // Show quiz interface
    showQuizInterface();
    
    // Load first question
    loadQuestion();
  }

  // Show quiz interface
  function showQuizInterface() {
    quizContainer.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    quizTitle.textContent = currentQuiz.title;
    updateProgress();
  }

  // Load current question
  function loadQuestion() {
    const question = currentQuiz.questions[currentQuestionIndex];
    if (!question) return;

    // Clear previous content
    questionContainer.innerHTML = '';
    
    // Create question HTML
    const questionHTML = `
      <div class="question-text" data-question-number="${currentQuestionIndex + 1}">${question.question}</div>
      <div class="options-container" id="optionsContainer">
        ${generateOptionsHTML(question)}
      </div>
    `;
    
    questionContainer.innerHTML = questionHTML;
    
    // Add event listeners to options
    addOptionListeners(question);
    
    // Update progress
    updateProgress();
    
    // Reset buttons
    resetButtons();
  }

  // Generate options HTML based on question type
  function generateOptionsHTML(question) {
    switch (question.type) {
      case 'single_choice':
        return question.answers.map(option => `
          <div class="option-item" data-option="${option.id}">
            <div class="option-input"></div>
            <div class="option-text">${option.text}</div>
          </div>
        `).join('');
        
      case 'multiple_choice':
        return question.answers.map(option => `
          <div class="option-item" data-option="${option.id}">
            <div class="option-input"></div>
            <div class="option-text">${option.text}</div>
          </div>
        `).join('');
        
      case 'true_false':
        return question.answers.map(option => `
          <div class="option-item" data-option="${option.id}">
            <div class="option-input"></div>
            <div class="option-text">${option.text}</div>
          </div>
        `).join('');
        
      default:
        return '<p>Loại câu hỏi chưa được hỗ trợ.</p>';
    }
  }

  // Add event listeners to options
  function addOptionListeners(question) {
    const optionItems = document.querySelectorAll('.option-item');
    
    optionItems.forEach(item => {
      item.addEventListener('click', () => {
        if (quizMode === 'training') {
          // Training mode: single selection
          optionItems.forEach(opt => opt.classList.remove('selected'));
          item.classList.add('selected');
        } else if (question.type === 'single_choice' || question.type === 'true_false') {
          // Single choice questions
          optionItems.forEach(opt => opt.classList.remove('selected'));
          item.classList.add('selected');
        } else if (question.type === 'multiple_choice') {
          // Multiple choice questions
          item.classList.toggle('selected');
        }
      });
    });
  }

  // Submit current answer
  async function submitCurrentAnswer() {
    const selectedOptions = document.querySelectorAll('.option-item.selected');

    if (selectedOptions.length === 0) {
      showAlert('Cảnh báo', 'Vui lòng chọn ít nhất một đáp án!', 'warning');
      return;
    }

    const question = currentQuiz.questions[currentQuestionIndex];
    const userAnswer = Array.from(selectedOptions).map(item => item.dataset.option);
    
    // Store user answer
    userAnswers[currentQuestionIndex] = userAnswer;
    
    // Check if this is the last question and user is submitting the final quiz
    if (currentQuestionIndex === currentQuiz.questions.length - 1 && submitAnswer.textContent === 'Nộp bài') {
      // Check if there are unanswered questions
      const unansweredCount = userAnswers.filter(answer => !answer || answer.length === 0).length;
      
      let confirmationMessage = 'Bạn có chắc muốn nộp bài? Sau khi nộp bài, bạn sẽ không thể thay đổi câu trả lời.';
      
      if (unansweredCount > 0) {
        confirmationMessage += `\n\n💡 Mẹo: Bạn còn ${unansweredCount} câu chưa làm. Bạn có thể bấm "Mục lục" để filter những câu chưa làm.`;
      }
      
      // Show confirmation modal before submitting final results
      const confirmed = await showConfirmation(
        'Xác nhận nộp bài',
        confirmationMessage,
        '📝',
        false
      );
      
      if (!confirmed) {
        return; // Don't submit if user cancels
      }
      
      // Show quiz results
      showQuizResults();
      return;
    }
    
    // Check answer and show result
    const isCorrect = checkAnswer(question, userAnswer);
    showAnswerResult(isCorrect, question);
    
    // Show appropriate buttons
    if (quizMode === 'training') {
      // Training mode: show result and next button
      submitAnswer.style.display = 'none';
      nextQuestion.style.display = 'inline-block';
    } else if (currentQuestionIndex === currentQuiz.questions.length - 1) {
      // Last question: show submit button
      submitAnswer.textContent = 'Nộp bài';
      submitAnswer.style.display = 'inline-block';
      nextQuestion.style.display = 'none';
    } else {
      // Not last question: show next button
      submitAnswer.style.display = 'none';
      nextQuestion.style.display = 'inline-block';
    }
  }

  // Check if answer is correct
  function checkAnswer(question, userAnswer) {
    const correctAnswers = question.correctAnswers || question.correctAnswers || 
                          (question.correctPairs ? question.correctPairs.map(p => `${p.left}-${p.right}`) : []);
    
    if (question.type === 'multiple_choice') {
      // For multiple choice, check if all selected answers are correct and no correct answers are missed
      const userSet = new Set(userAnswer);
      const correctSet = new Set(correctAnswers);
      return userSet.size === correctSet.size && 
             [...userSet].every(answer => correctSet.has(answer));
    } else {
      // For single choice and true/false
      return userAnswer.length === 1 && correctAnswers.includes(userAnswer[0]);
    }
  }

  // Show answer result
  function showAnswerResult(isCorrect, question) {
    const optionItems = document.querySelectorAll('.option-item');
    
    // Mark correct and incorrect answers
    optionItems.forEach(item => {
      const optionId = item.dataset.option;
      const isCorrectOption = question.correctAnswers.includes(optionId);
      
      if (isCorrectOption) {
        item.classList.add('correct');
      } else if (item.classList.contains('selected') && !isCorrectOption) {
        item.classList.add('incorrect');
      }
    });
    
    // Add result message
    const resultDiv = document.createElement('div');
    resultDiv.className = `result-message ${isCorrect ? 'correct' : 'incorrect'}`;
    resultDiv.innerHTML = `
      <h4>${isCorrect ? '✅ Chính xác!' : '❌ Chưa chính xác!'}</h4>
    `;
    
    questionContainer.appendChild(resultDiv);
  }

  // Load next question
  function loadNextQuestion() {
    currentQuestionIndex++;
    
    if (currentQuestionIndex < currentQuiz.questions.length) {
      loadQuestion();
    } else {
      // Quiz completed
      showQuizResults();
    }
  }

  // Show quiz results
  function showQuizResults() {
    let correctCount = 0;
    const answeredCount = userAnswers.filter(answer => answer && answer.length > 0).length;
    const unansweredCount = currentQuiz.questions.length - answeredCount;
    
    userAnswers.forEach((answer, index) => {
      if (answer && checkAnswer(currentQuiz.questions[index], answer)) {
        correctCount++;
      }
    });
    
    const percentage = Math.round((correctCount / currentQuiz.questions.length) * 100);
    const answeredPercentage = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    
    questionContainer.innerHTML = `
      <div style="text-align: center; padding: 2rem;">
        <h2 style="color: #1e3a8a; margin-bottom: 1rem;">🎉 Kết quả bài làm</h2>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 2rem 0;">
          <div style="background: #f0f9ff; border-radius: 12px; padding: 1.5rem;">
            <div style="font-size: 2rem; font-weight: bold; color: #3b82f6; margin-bottom: 0.5rem;">
              ${correctCount}/${currentQuiz.questions.length}
            </div>
            <div style="color: #64748b; font-size: 0.9rem;">Tổng điểm</div>
            <div style="color: #3b82f6; font-weight: 600; font-size: 1.2rem;">${percentage}%</div>
          </div>
          
          <div style="background: #fef3c7; border-radius: 12px; padding: 1.5rem;">
            <div style="font-size: 2rem; font-weight: bold; color: #f59e0b; margin-bottom: 0.5rem;">
              ${correctCount}/${answeredCount}
            </div>
            <div style="color: #64748b; font-size: 0.9rem;">Đáp án đã làm</div>
            <div style="color: #f59e0b; font-weight: 600; font-size: 1.2rem;">${answeredPercentage}%</div>
          </div>
        </div>
        
        <div style="background: #f8fafc; border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
            <span style="color: #64748b;">✅ Đã trả lời:</span>
            <span style="color: #059669; font-weight: 600;">${answeredCount} câu</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
            <span style="color: #64748b;">❌ Chưa làm:</span>
            <span style="color: #dc2626; font-weight: 600;">${unansweredCount} câu (0 điểm)</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: #64748b;">🎯 Đúng:</span>
            <span style="color: #10b981; font-weight: 600;">${correctCount} câu</span>
          </div>
        </div>
        
        <div style="background: #f0f9ff; border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem;">
          <p style="margin: 0; color: #374151;">
            ${percentage >= 80 ? '🌟 Xuất sắc! Bạn đã làm rất tốt.' : 
              percentage >= 60 ? '👍 Khá tốt! Hãy tiếp tục cố gắng.' : 
              percentage <= 20 ? '😡 Quá ngu! Lo ôn kĩ rồi hãy làm lại' : 
              '💪 Cần cố gắng nhiều hơn! Hãy ôn tập lại kiến thức.'}
          </p>
        </div>
        
        <div style="display: flex; gap: 1rem; justify-content: center;">
          <button onclick="window.quizManager.showReview()" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; border: none; padding: 12px 24px; border-radius: 12px; cursor: pointer; font-weight: 600; transition: all 0.3s ease; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.3);">
            👁️ Xem lại
          </button>
          <button onclick="restartCurrentQuiz()" style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; border: none; padding: 12px 24px; border-radius: 12px; cursor: pointer; font-weight: 600; transition: all 0.3s ease; box-shadow: 0 4px 14px rgba(59, 130, 246, 0.3);">
            🔄 Làm lại
          </button>
        </div>
      </div>
    `;
    
    // Show/hide buttons
    submitAnswer.style.display = 'none';
    nextQuestion.style.display = 'none';
    restartQuiz.style.display = 'none';
  }

  // Show review of all questions and answers
  function showReview() {
    let reviewHTML = `
      <div style="padding: 2rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
          <h2 style="color: #1e3a8a; margin: 0;">📝 Xem lại bài làm</h2>
          <button onclick="showQuizResults()" style="background: #64748b; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer;">
            ← Quay lại kết quả
          </button>
        </div>
    `;
    
    currentQuiz.questions.forEach((question, index) => {
      const userAnswer = userAnswers[index];
      const isAnswered = userAnswer && userAnswer.length > 0;
      const isCorrect = isAnswered && checkAnswer(question, userAnswer);
      
      const questionNumber = index + 1;
      const statusIcon = !isAnswered ? '⏸️' : (isCorrect ? '✅' : '❌');
      const statusColor = !isAnswered ? '#f59e0b' : (isCorrect ? '#10b981' : '#ef4444');
      const statusText = !isAnswered ? 'Chưa làm' : (isCorrect ? 'Đúng' : 'Sai');
      
      reviewHTML += `
        <div style="background: white; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; border: 2px solid ${statusColor}20; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <span style="background: ${statusColor}20; color: ${statusColor}; padding: 4px 12px; border-radius: 20px; font-weight: 600; font-size: 0.9rem;">
                ${statusIcon} Câu ${questionNumber} - ${statusText}
              </span>
            </div>
          </div>
          
          <div style="margin-bottom: 1rem;">
            <div style="color: #374151; font-weight: 600; margin-bottom: 0.5rem;">Câu hỏi:</div>
            <div style="color: #1f2937; line-height: 1.6;">${question.question}</div>
          </div>
          
          <div style="margin-bottom: 1rem;">
            <div style="color: #374151; font-weight: 600; margin-bottom: 0.5rem;">Đáp án:</div>
            <div style="display: flex; flex-direction: column; gap: 0.5rem;">
      `;
      
      // Show all options with correct/incorrect indicators
      question.answers.forEach(option => {
        const isCorrectAnswer = question.correctAnswers.includes(option.id);
        const isSelected = userAnswer && userAnswer.includes(option.id);
        
        let optionStyle = '';
        let icon = '';
        
        if (isCorrectAnswer) {
          optionStyle = 'background: #dcfce7; border-color: #10b981; color: #166534;';
          icon = '✅ ';
        } else if (isSelected && !isCorrectAnswer) {
          optionStyle = 'background: #fee2e2; border-color: #ef4444; color: #991b1b;';
          icon = '❌ ';
        } else {
          optionStyle = 'background: #f8fafc; border-color: #e2e8f0; color: #64748b;';
          icon = '';
        }
        
        reviewHTML += `
          <div style="border: 2px solid; border-radius: 8px; padding: 0.75rem; ${optionStyle}">
            ${icon}${option.text}
          </div>
        `;
      });
      
      reviewHTML += `
            </div>
          </div>
          
          ${!isAnswered ? `
            <div style="background: #fef3c7; border-radius: 8px; padding: 0.75rem; color: #92400e;">
              ⚠️ Bạn chưa trả lời câu hỏi này (0 điểm)
            </div>
          ` : ''}
        </div>
      `;
    });
    
    reviewHTML += `
        <div style="text-align: center; margin-top: 2rem;">
          <button onclick="showQuizResults()" style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; border: none; padding: 12px 24px; border-radius: 12px; cursor: pointer; font-weight: 600;">
            ← Quay lại kết quả
          </button>
        </div>
      </div>
    `;
    
    questionContainer.innerHTML = reviewHTML;
  }

  // Restart current quiz
  function restartCurrentQuiz() {
    startQuiz();
  }

  // Update progress
  function updateProgress() {
    const current = currentQuestionIndex + 1;
    const total = currentQuiz.questions.length;
    
    questionCounter.textContent = `Câu ${current}/${total}`;
    progressFill.style.width = `${(current / total) * 100}%`;
  }

  // Reset buttons
  function resetButtons() {
    submitAnswer.style.display = 'inline-block';
    submitAnswer.textContent = 'Nộp bài';
    nextQuestion.style.display = 'none';
    restartQuiz.style.display = 'none';
  }

  // Reset quiz state
  function resetQuizState() {
    currentQuiz = null;
    currentQuestionIndex = 0;
    userAnswers = [];
    quizMode = '';
    selectedLevel = '';
  }

  // Utility function to shuffle array
  function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Check if user is already logged in on page load
  const savedUserData = localStorage.getItem('userData');
  if (savedUserData) {
    const userData = JSON.parse(savedUserData);
    showHomePage(userData);
  }

  // Load quiz data on page load
  loadQuizData();
});
