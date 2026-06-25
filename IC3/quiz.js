// Quiz Management
class QuizManager {
  constructor() {
    // Quiz interface elements
    this.quizContainer = document.getElementById('quizContainer');
    this.quizTitle = document.getElementById('quizTitle');
    this.questionCounter = document.getElementById('questionCounter');
    this.progressFill = document.getElementById('progressFill');
    this.questionContainer = document.getElementById('questionContainer');
    this.submitAnswer = document.getElementById('submitAnswer');
    this.nextQuestion = document.getElementById('nextQuestion');
    this.prevQuestion = document.getElementById('prevQuestion');
    this.restartQuiz = document.getElementById('restartQuiz');
    this.quitQuiz = document.getElementById('quitQuiz');

    // Table of contents elements
    this.tableOfContentsBtn = document.getElementById('tableOfContentsBtn');
    this.tableOfContentsModal = document.getElementById('tableOfContentsModal');
    this.closeTableOfContents = document.getElementById('closeTableOfContents');
    this.tocTotalQuestions = document.getElementById('tocTotalQuestions');
    this.tocAnsweredQuestions = document.getElementById('tocAnsweredQuestions');
    this.tocUnansweredQuestions = document.getElementById('tocUnansweredQuestions');
    this.tocQuestionList = document.getElementById('tocQuestionList');
    this.tocFilterUnanswered = document.getElementById('tocFilterUnanswered');
    this.tocUnansweredBadge = document.getElementById('tocUnansweredBadge');

    // Custom confirmation modal elements
    this.confirmationModal = document.getElementById('confirmationModal');
    this.confirmationIcon = document.getElementById('confirmationIcon');
    this.confirmationTitle = document.getElementById('confirmationTitle');
    this.confirmationMessage = document.getElementById('confirmationMessage');
    this.cancelConfirmation = document.getElementById('cancelConfirmation');
    this.confirmConfirmation = document.getElementById('confirmConfirmation');

    // Custom alert modal elements
    this.alertModal = document.getElementById('alertModal');
    this.alertIcon = document.getElementById('alertIcon');
    this.alertTitle = document.getElementById('alertTitle');
    this.alertMessage = document.getElementById('alertMessage');
    this.closeAlert = document.getElementById('closeAlert');

    // Review modal elements
    this.reviewModal = document.getElementById('reviewModal');
    this.reviewModalTitle = document.getElementById('reviewModalTitle');
    this.reviewModalContent = document.getElementById('reviewModalContent');
    this.reviewFilterIncorrect = document.getElementById('reviewFilterIncorrect');
    this.reviewIncorrectBadge = document.getElementById('reviewIncorrectBadge');
    this.closeReviewModal = document.getElementById('closeReviewModal');

    // Global quiz state
    this.quizData = null;
    this.currentQuiz = null;
    this.currentQuestionIndex = 0;
    this.quizMode = '';
    this.userAnswers = [];
    this.selectedLevel = '';
    this.isShowingResults = false;

    // Custom confirmation callback
    this.confirmationCallback = null;

    // Table of contents filter state
    this.tocFilterActive = false;

    // Review filter state
    this.reviewFilterActive = false;

    this.init();
    this.initModalListeners();
  }

  init() {
    // Level card clicks
    const levelCards = document.querySelectorAll('.level-card');
    levelCards.forEach(card => {
      card.addEventListener('click', () => {
        const level = card.dataset.level;
        this.showLevelOptions(level);
      });
    });

    // Level button clicks
    const levelButtons = document.querySelectorAll('.level-btn');
    levelButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const card = btn.closest('.level-card');
        const level = card.dataset.level;
        this.showLevelOptions(level);
      });
    });

    // Quiz interface buttons
    this.quitQuiz.addEventListener('click', async () => {
      // If showing results, exit to main screen
      if (this.isShowingResults) {
        const confirmed = await this.showConfirmation(
          'Xác nhận thoát',
          'Bạn có chắc muốn thoát và quay lại màn hình chính?',
          '🚪',
          true
        );
        if (confirmed) {
          this.hideQuizInterface();
        }
      } else {
        // If in quiz mode, show confirmation and then results
        const answeredCount = this.userAnswers.filter(answer => answer && answer.length > 0).length;
        const totalCount = this.currentQuiz.questions.length;
        const unansweredCount = totalCount - answeredCount;

        const confirmed = await this.showConfirmation(
          'Xác nhận thoát',
          `Bạn có chắc muốn thoát khỏi bài làm?\nĐã trả lời ${answeredCount}/${totalCount} câu.\n${unansweredCount > 0 ? `${unansweredCount} câu chưa làm sẽ được tính 0 điểm.` : ''}`,
          '🚪',
          true
        );
        if (confirmed) {
          this.showQuizResults();
        }
      }
    });

    this.submitAnswer.addEventListener('click', () => this.submitCurrentAnswer());
    this.nextQuestion.addEventListener('click', () => this.loadNextQuestion());
    this.prevQuestion.addEventListener('click', () => this.loadPreviousQuestion());
    this.restartQuiz.addEventListener('click', () => this.restartCurrentQuiz());

    // Keyboard event listener for navigation
    document.addEventListener('keydown', (e) => {
      if (this.isShowingResults) return;

      // Enter key in TRAINING mode
      if (e.key === 'Enter' && this.quizMode === 'training') {
        // Check if submit button is visible
        if (this.submitAnswer.style.display !== 'none' && this.submitAnswer.textContent !== 'Kết thúc') {
          e.preventDefault();
          this.submitCurrentAnswer();
        }
        // Check if next button is visible (after submitting)
        else if (this.nextQuestion.style.display !== 'none') {
          e.preventDefault();
          this.loadNextQuestion();
        }
      }

      // Arrow keys and Page Up/Page Down for navigation
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        // console.log('ArrowRight/PageDown pressed, nextQuestion display:', this.nextQuestion.style.display);
        // Check if next button is visible OR if submit button can act as next (testing/practice mode)
        if (this.nextQuestion.style.display !== 'none') {
          e.preventDefault();
          this.loadNextQuestion();
        } else if ((this.quizMode === 'testing' || this.quizMode === 'practice') &&
                   this.submitAnswer.style.display !== 'none' &&
                   this.submitAnswer.textContent === 'Tiếp theo') {
          e.preventDefault();
          this.submitCurrentAnswer();
        }
      }

      if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        // console.log('ArrowLeft/PageUp pressed, prevQuestion display:', this.prevQuestion.style.display);
        if (this.prevQuestion.style.display !== 'none') {
          e.preventDefault();
          this.loadPreviousQuestion();
        }
      }
    });

    // Table of contents event listeners
    this.tableOfContentsBtn.addEventListener('click', () => this.showTableOfContents());
    this.closeTableOfContents.addEventListener('click', () => this.hideTableOfContents());
    this.tocFilterUnanswered.addEventListener('change', () => this.toggleTocFilter());

    // Review modal event listeners
    this.closeReviewModal.addEventListener('click', () => this.hideReviewModal());
    this.reviewFilterIncorrect.addEventListener('change', () => this.toggleReviewFilter());

    // Load quiz data
    this.loadQuizData();
  }

  initModalListeners() {
    // Event listeners for custom modals
    this.cancelConfirmation.addEventListener('click', () => {
      if (this.confirmationCallback) {
        this.confirmationCallback(false);
      }
      this.hideConfirmationModal();
    });

    this.confirmConfirmation.addEventListener('click', () => {
      if (this.confirmationCallback) {
        this.confirmationCallback(true);
      }
      this.hideConfirmationModal();
    });

    this.closeAlert.addEventListener('click', () => this.hideAlertModal());

    // Review modal event listeners
    this.closeReviewModal.addEventListener('click', () => this.hideReviewModal());

    // Close modals when clicking overlay
    this.confirmationModal.addEventListener('click', (e) => {
      if (e.target === this.confirmationModal) {
        if (this.confirmationCallback) {
          this.confirmationCallback(false);
        }
        this.hideConfirmationModal();
      }
    });

    this.alertModal.addEventListener('click', (e) => {
      if (e.target === this.alertModal) {
        this.hideAlertModal();
      }
    });

    // Close review modal when clicking overlay
    this.reviewModal.addEventListener('click', (e) => {
      if (e.target === this.reviewModal) {
        this.hideReviewModal();
      }
    });

    // Close table of contents modal when clicking overlay
    this.tableOfContentsModal.addEventListener('click', (e) => {
      if (e.target === this.tableOfContentsModal) {
        this.hideTableOfContents();
      }
    });
  }

  // Custom confirmation modal function
  showConfirmation(title, message, icon = '⚠️', isDanger = false) {
    return new Promise((resolve) => {
      this.confirmationTitle.textContent = title;
      this.confirmationMessage.textContent = message;
      this.confirmationIcon.textContent = icon;
      this.confirmConfirmation.classList.toggle('danger', isDanger);

      this.confirmationCallback = resolve;
      this.confirmationModal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    });
  }

  hideConfirmationModal() {
    this.confirmationModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    this.confirmationCallback = null;
  }

  // Custom alert modal function
  showAlert(title, message, type = 'info') {
    const icons = {
      info: 'ℹ️',
      warning: '⚠️',
      error: '❌',
      success: '✅'
    };

    this.alertTitle.textContent = title;
    this.alertMessage.textContent = message;
    this.alertIcon.textContent = icons[type] || icons.info;

    // Remove existing type classes
    this.alertModal.classList.remove('warning', 'error', 'success');
    if (type !== 'info') {
      this.alertModal.classList.add(type);
    }

    this.alertModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  hideAlertModal() {
    this.alertModal.style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  // Review modal functions
  showReviewModal() {
    this.reviewModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  hideReviewModal() {
    this.reviewModal.style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  async showLevelOptions(level) {
    const levelNames = {
      '1': 'Cơ bản',
      '2': 'Trung cấp',
      '3': 'Nâng cao'
    };

    this.selectedLevel = level;

    // Load data for the selected level
    await this.loadQuizData(level);

    if (window.modalManager) {
      window.modalManager.setSelectedLevel(level);
      window.modalManager.showModal(
        `IC3 GS6 Level ${level} - ${levelNames[level]}`,
        `Chọn hoạt động cho Level ${level} - ${levelNames[level]}:`
      );
    }
  }

  handleOptionSelection(option, level) {
    this.quizMode = option;
    this.selectedLevel = level;
    
    if (option === 'practice') {
      // Practice mode: start immediately with random questions from all quizzes
      setTimeout(() => {
        this.startPracticeMode();
      }, 300);
    } else {
      // Training and Testing modes: show quiz selection
      setTimeout(() => {
        this.showQuizSelection();
      }, 300);
    }
  }

  showQuizSelection() {
    if (!this.quizData) {
      this.showAlert('Lỗi', 'Dữ liệu câu hỏi chưa được tải. Vui lòng tải lại trang.', 'error');
      return;
    }

    if (window.modalManager) {
      window.modalManager.showQuizSelection(this.quizData.quizzes, this.quizMode);
    }
  }

  async selectQuiz(quiz) {
    // Reload quiz data from JSON to get fresh unshuffled questions
    await this.loadQuizData(this.selectedLevel);

    // Load fresh quiz data from quizData to avoid using shuffled questions
    if (this.quizData && this.quizData.quizzes) {
      const freshQuiz = this.quizData.quizzes.find(q => q.quizId === quiz.quizId);
      if (freshQuiz) {
        this.currentQuiz = freshQuiz;
      } else {
        this.currentQuiz = quiz;
      }
    } else {
      this.currentQuiz = quiz;
    }
    // Store original questions to reset when switching modes
    this.originalQuestions = JSON.parse(JSON.stringify(this.currentQuiz.questions));
    this.startQuiz();
  }

  async loadQuizData(level = null) {
    try {
      const dataFile = level ? `data${level}.json` : 'data1.json';
      const response = await fetch(dataFile);
      this.quizData = await response.json();
    } catch (error) {
      console.error('Error loading quiz data:', error);
      this.showAlert('Lỗi', 'Không thể tải dữ liệu câu hỏi. Vui lòng thử lại sau.', 'error');
    }
  }

  startPracticeMode() {
    if (!this.quizData) {
      this.showAlert('Lỗi', 'Dữ liệu câu hỏi chưa được tải. Vui lòng tải lại trang.', 'error');
      return;
    }

    // Collect all questions from all quizzes
    const allQuestions = [];
    this.quizData.quizzes.forEach(quiz => {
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

    // Create a temporary quiz object with settings for shuffling
    this.currentQuiz = {
      quizId: 'practice_mix',
      title: 'Thi thử 45 câu (Ngẫu nhiên)',
      subject: 'Tổng hợp',
      grade: 'Mixed',
      category: 'Practice',
      description: 'Bài thi thử ngẫu nhiên từ tất cả các bộ câu hỏi',
      questions: selectedQuestions,
      settings: {
        shuffleQuestions: true,
        shuffleOptions: true,
        timeLimit: 1800
      }
    };

    this.startQuiz();
  }

  startQuiz() {
    if (window.modalManager) {
      window.modalManager.hideModal();
      window.modalManager.hideQuizSelectionModal();
    }

    // Initialize quiz state
    this.currentQuestionIndex = 0;
    this.userAnswers = [];
    this.currentMatches = []; // Reset matching state
    this.shuffledQuestions = {}; // Reset shuffled questions cache
    this.quizStartTime = Date.now();

    // Reset questions to original order before shuffling
    if (this.originalQuestions) {
      this.currentQuiz.questions = JSON.parse(JSON.stringify(this.originalQuestions));
    }

    // Shuffle questions if needed (for testing and practice modes)
    if (this.quizMode === 'testing' || this.quizMode === 'practice') {
      this.currentQuiz.questions = this.shuffleArray([...this.currentQuiz.questions]);
    }

    // Show quiz interface
    this.showQuizInterface();

    // Load first question
    this.loadQuestion();
  }

  showQuizInterface() {
    this.quizContainer.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    this.quizTitle.textContent = this.currentQuiz.title;
    this.updateProgress();
    
    // Show table of contents button when starting quiz
    this.tableOfContentsBtn.style.display = 'inline-block';
  }

  hideQuizInterface() {
    this.quizContainer.style.display = 'none';
    document.body.style.overflow = 'auto';
    this.isShowingResults = false;
    this.resetQuizState();
  }

  loadQuestion() {
    const question = this.currentQuiz.questions[this.currentQuestionIndex];
    if (!question) return;

    // Reset currentMatches when loading a new question to prevent cross-contamination
    this.currentMatches = [];

    // Create a copy of the question and shuffle options if needed
    const questionToDisplay = this.prepareQuestionForDisplay(question);

    // Clear previous content
    this.questionContainer.innerHTML = '';

    // Create question HTML
    const questionHTML = `
      <div class="question-text" data-question-number="${this.currentQuestionIndex + 1}">${questionToDisplay.question}</div>
      <div class="options-container" id="optionsContainer">
        ${this.generateOptionsHTML(questionToDisplay)}
      </div>
    `;

    this.questionContainer.innerHTML = questionHTML;

    // Restore previously selected answer if exists (before adding listeners)
    this.restoreAnswer(question, questionToDisplay);

    // Add event listeners to options (after restoration)
    this.addOptionListeners(questionToDisplay);
    
    // Check if this question has been answered
    const userAnswer = this.userAnswers[this.currentQuestionIndex];
    const isAnswered = userAnswer && userAnswer.length > 0;
    
    if (isAnswered) {
      // Only show result for answered questions in training mode
      // In testing/practice mode, don't show results until the end
      if (this.quizMode === 'training') {
        const isCorrect = this.checkAnswer(question, userAnswer);
        this.showAnswerResult(isCorrect, question);
        
        // Disable options for answered questions
        this.disableQuestionOptions(questionToDisplay);
      }
      
      // Check if this is the last question
      const isLastQuestion = this.currentQuestionIndex === this.currentQuiz.questions.length - 1;
      
      if (isLastQuestion) {
        // Show Kết thúc button for last answered question
        this.submitAnswer.textContent = 'Kết thúc';
        this.submitAnswer.style.display = 'inline-block';
        
        // Hide ALL navigation buttons for last question as requested
        this.nextQuestion.style.display = 'none';
        this.prevQuestion.style.display = 'none';
      } else {
        // Hide submit button and show navigation buttons for other answered questions
        this.submitAnswer.style.display = 'none';
        this.nextQuestion.style.display = 'inline-block';
        if (this.currentQuestionIndex > 0) {
          this.prevQuestion.style.display = 'inline-block';
        }
      }
    } else {
      // Handle buttons for unanswered questions directly
      this.submitAnswer.style.display = 'inline-block';
      this.nextQuestion.style.display = 'none';
      this.prevQuestion.style.display = 'none';
      this.restartQuiz.style.display = 'none';

      // Set button text based on quiz mode and question index
      if (this.quizMode === 'testing' || this.quizMode === 'practice') {
        if (this.currentQuestionIndex < this.currentQuiz.questions.length - 1) {
          this.submitAnswer.textContent = 'Tiếp theo';
          
          if (this.currentQuestionIndex > 0) {
            this.prevQuestion.style.display = 'inline-block';
          }
        } else {
          // Last question: initially show "Nộp bài", only show "Kết thúc" after answer result logic (if any)
          this.submitAnswer.textContent = 'Nộp bài';
          // Hide navigation for last question
          this.prevQuestion.style.display = 'none';
        }
      } else {
        this.submitAnswer.textContent = 'Nộp bài';
      }
    }
    
    // Update progress
    this.updateProgress();
  }

  restoreAnswer(originalQuestion, displayedQuestion) {
    const savedAnswer = this.userAnswers[this.currentQuestionIndex];
    if (!savedAnswer || savedAnswer.length === 0) return;

    switch (originalQuestion.type) {
      case 'single_choice':
      case 'true_false':
        // Restore single selection
        const selectedOption = savedAnswer[0];
        const optionElement = document.querySelector(`.option-item[data-option="${selectedOption}"]`);
        if (optionElement) {
          optionElement.classList.add('selected');
        }
        break;
        
      case 'multiple_choice':
        // Restore multiple selections
        savedAnswer.forEach(optionId => {
          const optionElement = document.querySelector(`.option-item[data-option="${optionId}"]`);
          if (optionElement) {
            optionElement.classList.add('selected');
          }
        });
        break;
        
      case 'ordering':
        // Restore ordering by setting dropdown values
        const orderSelects = document.querySelectorAll('.order-select');
        savedAnswer.forEach((itemId, index) => {
          const select = document.querySelector(`.order-select[data-item="${itemId}"]`);
          if (select) {
            select.value = index + 1;
          }
        });
        break;
        
      case 'matching':
        // Restore matching pairs
        this.currentMatches = savedAnswer.map(answer => {
          const [left, right] = answer.split('-');
          return { left, right };
        });

        // Don't restore visual state here - let handleMatchingQuestion handle it
        // since it needs to set up event listeners with the correct initial state
        break;

      case 'table':
        // Restore table selections as matches
        this.currentMatches = savedAnswer.map(answer => ({
          row: answer.row,
          column: answer.column
        }));
        // Don't restore visual state here - let handleTableQuestion handle it
        break;

      case 'statement_judgement':
        // Restore statement judgments
        savedAnswer.forEach(answer => {
          const optionElement = document.querySelector(`.statement-option[data-statement="${answer.statement}"][data-value="${answer.answer ? 'true' : 'false'}"]`);
          if (optionElement) {
            optionElement.classList.add(`selected-${answer.answer ? 'true' : 'false'}`);
          }
        });
        break;

      case 'passage_judgement':
        // Restore passage judgments
        savedAnswer.forEach(answer => {
          const radioElement = document.querySelector(`.answer-radio[name="question_${answer.questionId}"][value="${answer.answer}"]`);
          if (radioElement) {
            radioElement.checked = true;
            radioElement.dispatchEvent(new Event('change'));
          }
        });
        break;

      case 'image_click':
        // Restore marker position
        if (savedAnswer.length > 0 && savedAnswer[0]) {
          const questionImage = document.getElementById('questionImage');
          const draggableMarker = document.getElementById('draggableMarker');

          if (questionImage && draggableMarker) {
            const naturalX = savedAnswer[0].x;
            const naturalY = savedAnswer[0].y;

            // Calculate scale factor
            const naturalWidth = questionImage.naturalWidth;
            const displayedWidth = questionImage.getBoundingClientRect().width;
            const scale = naturalWidth > 0 ? displayedWidth / naturalWidth : 1;

            // Convert natural coordinates to displayed coordinates
            const displayedX = naturalX * scale;
            const displayedY = naturalY * scale;

            // Show marker at restored position
            draggableMarker.style.display = 'block';
            draggableMarker.style.left = `${displayedX}px`;
            draggableMarker.style.top = `${displayedY}px`;
          }
        }
        break;
    }
  }

  prepareQuestionForDisplay(question) {
    // Check if we already have a shuffled version of this question
    const questionKey = `${this.currentQuestionIndex}_${question.id}`;
    
    if (this.shuffledQuestions && this.shuffledQuestions[questionKey]) {
      // Return the already shuffled version
      return this.shuffledQuestions[questionKey];
    }
    
    const questionCopy = JSON.parse(JSON.stringify(question));
    
    // Shuffle options and items based on quiz settings (only on first load)
    // Do NOT shuffle in training mode
    if (this.currentQuiz.settings && this.currentQuiz.settings.shuffleOptions && this.quizMode !== 'training') {
      if (questionCopy.type === 'single_choice' || questionCopy.type === 'multiple_choice' || questionCopy.type === 'true_false') {
        questionCopy.answers = this.shuffleArray([...questionCopy.answers]);

      } else if (questionCopy.type === 'ordering') {
        // For ordering questions, shuffle the items so user has to arrange them
        // Do NOT shuffle correctAnswers - they should remain in the original correct order
        questionCopy.answers = this.shuffleArray([...questionCopy.answers]);

      } else if (questionCopy.type === 'statement_judgement') {
        // For statement_judgement questions, shuffle the statements
        // Handle both 'answers' and 'row answers' field names
        const answers = questionCopy.answers || questionCopy["row answers"];
        if (answers && Array.isArray(answers)) {
          if (questionCopy.answers) {
            questionCopy.answers = this.shuffleArray([...answers]);
          } else {
            questionCopy["row answers"] = this.shuffleArray([...answers]);
          }
        }

      } else if (questionCopy.type === 'matching') {
        questionCopy.leftItems = this.shuffleArray([...questionCopy.leftItems]);
        questionCopy.rightItems = this.shuffleArray([...questionCopy.rightItems]);

      } else if (questionCopy.type === 'table') {
        // For table questions, shuffle the rows and columns
        const rows = questionCopy["row answers"] || questionCopy.answers || [];
        if (rows && Array.isArray(rows)) {
          if (questionCopy["row answers"]) {
            questionCopy["row answers"] = this.shuffleArray([...rows]);
          } else {
            questionCopy.answers = this.shuffleArray([...rows]);
          }
        }
        if (questionCopy["column options"] && Array.isArray(questionCopy["column options"])) {
          questionCopy["column options"] = this.shuffleArray([...questionCopy["column options"]]);
        }

      } else if (questionCopy.answers && Array.isArray(questionCopy.answers) && questionCopy.answers.length > 0) {
        // For any other question type with answers array, shuffle it
        questionCopy.answers = this.shuffleArray([...questionCopy.answers]);
      }
    }
    
    // Store the shuffled version for future use
    if (!this.shuffledQuestions) {
      this.shuffledQuestions = {};
    }
    this.shuffledQuestions[questionKey] = questionCopy;
    
    return questionCopy;
  }

  generateOptionsHTML(question) {

    switch (question.type) {
      case 'single_choice':
        return `
          <div class="options-container single-choice">
            <div class="options-left">
              ${question.answers.map(option => `
                <div class="option-item" data-option="${option.id}">
                  <div class="option-input"></div>
                  <div class="option-text">${option.text}</div>
                </div>
              `).join('')}
            </div>
            ${question.image ? `
              <div class="options-right">
                <img src="${question.image}" alt="Question image" class="question-image-zoomable" onclick="window.zoomImage(this.src)">
              </div>
            ` : ''}
          </div>
        `;
        
      case 'multiple_choice':
        return `
          <div class="options-container multiple-choice">
            ${question.answers.map(option => `
              <div class="option-item" data-option="${option.id}">
                <div class="option-input"></div>
                <div class="option-text">${option.text}</div>
              </div>
            `).join('')}
          </div>
        `;
        
      case 'true_false':
        return `
          <div class="options-container true-false">
            ${question.answers.map(option => `
              <div class="option-item" data-option="${option.id}">
                <div class="option-input"></div>
                <div class="option-text">${option.text}</div>
              </div>
            `).join('')}
          </div>
        `;
        
      case 'ordering':
        return `
          <div class="ordering-container" id="orderingContainer">
            ${question.answers.map((item, index) => `
              <div class="ordering-item" data-item="${item.id}">
                <div class="item-text">${item.text}</div>
                <div class="item-order">
                  <label>Thứ tự:</label>
                  <select class="order-select" data-item="${item.id}">
                    <option value="">-- Chọn --</option>
                    ${question.answers.map((_, i) => `
                      <option value="${i + 1}">${i + 1}</option>
                    `).join('')}
                  </select>
                </div>
              </div>
            `).join('')}
          </div>
        `;
        
      case 'matching':
        // Validate data structure
        if (!question.leftItems || !question.rightItems) {
          console.error('Missing leftItems or rightItems in matching question');
          return '<p>Dữ liệu câu hỏi nối không hợp lệ.</p>';
        }

        // Check if this is a complex matching question with "Chọn" pattern
        const isComplexMatching = question.leftItems.some(item => item.text.includes('Chọn'));

        if (isComplexMatching) {
          // Custom display for complex matching questions with embedded dropdowns
          return `
            <div class="complex-matching-wrapper">
              <table class="complex-matching-table">
                <thead>
                  <tr>
                    <th style="width: 60%; padding: 0.75rem; text-align: left; background: linear-gradient(135deg, #3b82f6, #2563eb); color: white; font-weight: 600;">Nội dung</th>
                    <th style="width: 40%; padding: 0.75rem; text-align: left; background: linear-gradient(135deg, #3b82f6, #2563eb); color: white; font-weight: 600;">Chọn đáp án</th>
                  </tr>
                </thead>
                <tbody>
                  ${question.leftItems.map((item, index) => `
                    <tr style="border-bottom: 1px solid #e5e7eb;">
                      <td style="padding: 0.75rem; color: #1e293b;">
                        ${item.text ? item.text.replace(/(chọn \d+)/gi, '<strong style="color: #3b82f6; font-weight: 700;">$1</strong>') : ''}
                        ${item.image ? `<img src="${item.image}" alt="" style="max-width: 100px; max-height: 80px; object-fit: contain; display: block; margin-top: 0.5rem;" />` : ''}
                      </td>
                      <td style="padding: 0.75rem;">
                        <select class="complex-matching-select" data-left="${item.id}">
                          <option value="">-- Chọn --</option>
                          ${question.rightItems.map(rightItem => `
                            <option value="${rightItem.id}">${rightItem.text || (rightItem.image ? 'Hình ảnh ' + (question.rightItems.indexOf(rightItem) + 1) : '')}</option>
                          `).join('')}
                        </select>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `;
        }

        // Standard matching display
        return `
          <div class="matching-drag-drop">
            <h3 style="text-align: center; margin-bottom: 1.5rem; color: #1e3a8a;">Kéo thả thiết bị vào chức năng tương ứng</h3>

            <div style="display: flex; gap: 2rem; justify-content: center; flex-wrap: wrap;">
              <div style="flex: 1; min-width: 200px;">
                <h4 style="text-align: center; margin-bottom: 1rem; color: #3b82f6; font-weight: 600;">Thiết bị (Kéo)</h4>
                <div id="dragSource" style="display: flex; flex-direction: column; gap: 0.75rem;">
                  ${question.leftItems.map((item, index) => `
                    <div class="draggable-item"
                         draggable="true"
                         data-item="${item.id}"
                         data-text="${item.text}"
                         style="background: linear-gradient(135deg, #3b82f6, #60a5fa);
                                color: white;
                                border: none;
                                border-radius: 8px;
                                padding: 0.75rem 1rem;
                                cursor: grab;
                                transition: all 0.2s;
                                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                                user-select: none;">
                      <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <span style="background: rgba(255,255,255,0.2);
                               width: 20px;
                               height: 20px;
                               border-radius: 50%;
                               display: flex;
                               align-items: center;
                               justify-content: center;
                               font-size: 0.75rem;
                               font-weight: bold;">⋮⋮</span>
                        ${item.text ? `<span style="font-weight: 500;">${item.text}</span>` : ''}
                        ${item.image ? `<img src="${item.image}" alt="" style="max-width: 60px; max-height: 40px; object-fit: contain;" />` : ''}
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
              
              <div style="flex: 1; min-width: 200px;">
                <h4 style="text-align: center; margin-bottom: 1rem; color: #10b981; font-weight: 600;">Chức năng (Thả vào đây)</h4>
                <div id="dropZones" style="display: flex; flex-direction: column; gap: 0.75rem;">
                  ${question.rightItems.map((item, index) => `
                    <div class="drop-zone"
                         data-target="${item.id}"
                         data-text="${item.text}"
                         style="background: #f8fafc;
                                border: 2px dashed #d1d5db;
                                border-radius: 8px;
                                padding: 0.75rem 1rem;
                                min-height: 80px;
                                display: flex;
                                flex-direction: column;
                                gap: 0.5rem;
                                transition: all 0.2s;
                                position: relative;">
                      <div class="function-label" style="display: flex; align-items: center; gap: 0.5rem; padding-bottom: 0.5rem; border-bottom: 1px solid #e5e7eb;">
                        <span style="background: #10b981;
                               color: white;
                               width: 20px;
                               height: 20px;
                               border-radius: 50%;
                               display: flex;
                               align-items: center;
                               justify-content: center;
                               font-size: 0.75rem;
                               font-weight: bold;">${index + 1}</span>
                        ${item.text ? `<span style="color: #374151; font-weight: 600;">${item.text}</span>` : ''}
                      </div>
                      ${item.image ? `
                        <div style="display: flex; justify-content: center; padding: 0.5rem 0;">
                          <img src="${item.image}" alt="" style="max-width: 100px; max-height: 80px; object-fit: contain;" />
                        </div>
                      ` : ''}
                      <div class="dropped-item" style="display: none; min-height: 40px; align-items: center; justify-content: center;">
                        <!-- Dropped item will appear here -->
                      </div>
                      <div class="empty-placeholder" style="color: #9ca3af; font-size: 0.85rem; font-style: italic; text-align: center; padding: 0.5rem 0;">
                        Kéo thiết bị vào đây
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
            
            <div id="dragDropStatus" style="margin-top: 1.5rem; text-align: center; font-size: 0.9rem; color: #64748b;">
              Kéo thiết bị từ bên trái và thả vào chức năng tương ứng bên phải.
            </div>
          </div>
        `;
        
      case 'statement_judgement':
        return `
          <div class="statement-container">
            ${(question.answers || question["row answers"]).map(statement => `
              <div class="statement-item" data-statement="${statement.id}">
                <div class="statement-text">${statement.text}</div>
                <div class="statement-options">
                  <div class="statement-option" data-statement="${statement.id}" data-value="true">Đúng</div>
                  <div class="statement-option" data-statement="${statement.id}" data-value="false">Sai</div>
                </div>
              </div>
            `).join('')}
          </div>
        `;
        
case 'passage_judgement':
  return `
    <div class="passage-judgement-table">
      <div class="table-header">
        <span class="table-icon">📖</span>
        <h3>Đọc đoạn văn và chọn Đúng/Sai cho mỗi câu</h3>
      </div>
      
      <div class="judgement-table-container">
        <table class="judgement-table">
          <thead>
            <tr>
              <th class="content-column">
                <div class="column-header">
                  <span class="header-icon">📝</span>
                  <span>Nội dung đoạn văn</span>
                </div>
              </th>
              <th class="true-column">
                <div class="column-header true-header">
                  <span class="header-icon">✓</span>
                  <span>Đúng</span>
                </div>
              </th>
              <th class="false-column">
                <div class="column-header false-header">
                  <span class="header-icon">✗</span>
                  <span>Sai</span>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>

            ${/*
            <!-- Passage content row -->
            <tr class="passage-row">
              <td colspan="3" class="passage-cell">
                <div class="passage-content-table">
                  ${question.passage.map((paragraph, index) => `
                    <div class="passage-paragraph" data-paragraph="${index + 1}">
                      <span class="paragraph-marker">${index + 1}</span>
                      <p class="paragraph-text">${paragraph}</p>
                    </div>
                  `).join('')}
                </div>
              </td>
            </tr>
            */''}

            <!-- Question rows -->
            ${question.questions.map((q, index) => `
              <tr class="question-row" data-question="${q.id}">
                <td class="question-cell">
                  <div class="question-content">
                    <span class="question-badge">Câu ${index + 1}</span>
                    <p class="question-text">${q.statement}</p>
                  </div>
                </td>

                <td class="answer-cell true-cell">
                  <div class="radio-wrapper">
                    <input type="radio" 
                           name="question_${q.id}" 
                           id="true_${q.id}" 
                           data-question-id="${q.id}"
                           value="true" 
                           class="answer-radio true-radio">
                    <label for="true_${q.id}" class="radio-label true-label">
                      <span class="radio-indicator"></span>
                      <span class="radio-text">Đúng</span>
                    </label>
                  </div>
                </td>

                <td class="answer-cell false-cell">
                  <div class="radio-wrapper">
                    <input type="radio" 
                           name="question_${q.id}" 
                           id="false_${q.id}" 
                           value="false" 
                           class="answer-radio false-radio">
                    <label for="false_${q.id}" class="radio-label false-label">
                      <span class="radio-indicator"></span>
                      <span class="radio-text">Sai</span>
                    </label>
                  </div>
                </td>
              </tr>
            `).join('')}

          </tbody>
        </table>
      </div>
      
      <div class="table-footer">
        <div class="progress-summary">
          <div class="progress-info">
            <span class="progress-label">Tiến độ:</span>
            <span class="progress-count" id="progressCount">
              0/${question.questions.length}
            </span>
          </div>
          <div class="progress-bar-table">
            <div class="progress-fill-table" id="progressFillTable"></div>
          </div>
        </div>
      </div>
    </div>
  `;

      case 'image_click':
        return `
          <div class="image-click-container" id="imageClickContainer">
            <div class="image-wrapper" style="position: relative; display: inline-block;">
              <img src="${question.image}" alt="Question image" class="question-image" id="questionImage" style="max-width: 100%; height: auto; display: block; cursor: crosshair;">
              <div class="draggable-marker"
                   id="draggableMarker"
                   style="position: absolute;
                          width: 30px;
                          height: 30px;
                          border-radius: 50%;
                          background: #3b82f6;
                          border: 3px solid #ffffff;
                          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                          cursor: grab;
                          display: none;
                          z-index: 10;">
              </div>
            </div>
            <div style="margin-top: 1rem; text-align: center; color: #64748b; font-size: 0.9rem;">
              Nhấp vào ảnh để tạo điểm đánh dấu, sau đó kéo đến vị trí đúng
            </div>
          </div>
        `;

      case 'table':
        return `
          <div class="table-container">
            <table class="matching-table">
              <thead>
                <tr>
                  <th>Câu hỏi</th>
                  <th>Đáp án của bạn</th>
                </tr>
              </thead>
              <tbody>
                ${(question["row answers"] || question.answers || []).map(row => `
                  <tr data-row="${row.id}">
                    <td>${row.text}</td>
                    <td class="drop-zone" data-row="${row.id}">
                      <div class="empty-placeholder">Kéo vào đây</div>
                      <div class="dropped-item" style="display: none;"></div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="column-options-container">
              <h4>Kéo các tùy chọn vào bảng:</h4>
              <div class="column-options">
                ${question["column options"] ? question["column options"].map(col => `
                  <div class="draggable-item table-option" data-item="${col.id}" data-text="${col.text}" draggable="true">
                    ${col.text}
                  </div>
                `).join('') : ''}
              </div>
            </div>
          </div>
        `;

      default:
        console.warn('Unsupported question type:', question.type);
        return `<p>Loại câu hỏi chưa được hỗ trợ: ${question.type}</p>`;
    }
  }

  addOptionListeners(question) {
    switch (question.type) {
      case 'single_choice':
      case 'true_false':
      case 'multiple_choice':
        this.handleChoiceQuestions(question);
        break;
      case 'ordering':
        this.handleOrderingQuestion(question);
        break;
      case 'matching':
        // Check if this is a complex matching question
        const isComplexMatching = question.leftItems && question.leftItems.some(item => item.text.includes('Chọn'));
        if (isComplexMatching) {
          this.handleComplexMatchingQuestion(question);
        } else {
          this.handleMatchingQuestion(question);
        }
        break;
      case 'statement_judgement':
        this.handleStatementJudgementQuestion(question);
        break;
      case 'passage_judgement':
        this.handlePassageJudgementQuestion(question);
        break;
      case 'image_click':
        this.handleImageClickQuestion(question);
        break;
      case 'table':
        this.handleTableQuestion(question);
        break;
    }
  }

  handleChoiceQuestions(question) {
    const optionItems = document.querySelectorAll('.option-item');
    
    optionItems.forEach(item => {
      item.addEventListener('click', () => {
        if (question.type === 'single_choice' || question.type === 'true_false') {
          // Single choice questions: clear other selections
          optionItems.forEach(opt => opt.classList.remove('selected'));
          item.classList.add('selected');
        } else if (question.type === 'multiple_choice') {
          // Multiple choice questions: allow multiple selections
          item.classList.toggle('selected');
        }
        // Auto-save after selection change
        this.autoSaveCurrentAnswer();
      });
    });
  }

  handleOrderingQuestion(question) {
    const container = document.getElementById('orderingContainer');
    const orderSelects = container.querySelectorAll('.order-select');

    orderSelects.forEach(select => {
      select.addEventListener('change', () => {
        // Auto-save after changing order
        this.autoSaveCurrentAnswer();
      });
    });
  }

  handleMatchingQuestion(question) {
    const draggableItems = document.querySelectorAll('.draggable-item');
    const dropZones = document.querySelectorAll('.drop-zone');
    const statusDiv = document.getElementById('dragDropStatus');

    // Initialize matches with existing currentMatches if available (for restored answers)
    let matches = this.currentMatches && Array.isArray(this.currentMatches) ? [...this.currentMatches] : [];
    let draggedElement = null;

    // Create return zone for dragging items back
    this.createLeftSideReturnZone();

    // Restore visual state if matches were restored (before setting up event listeners)
    if (matches.length > 0) {
      // Group matches by right zone to handle multiple items per zone
      const matchesByZone = {};
      matches.forEach(match => {
        if (!matchesByZone[match.right]) {
          matchesByZone[match.right] = [];
        }
        matchesByZone[match.right].push(match);
      });

      // Hide all left items that are matched
      matches.forEach(match => {
        const leftItem = document.querySelector(`#dragSource .draggable-item[data-item="${match.left}"]`);
        if (leftItem) {
          leftItem.style.display = 'none';
        }
      });

      // Rebuild each drop zone with its matches
      Object.keys(matchesByZone).forEach(zoneId => {
        const zoneMatches = matchesByZone[zoneId];
        const dropZone = document.querySelector(`#dropZones .drop-zone[data-target="${zoneId}"]`);

        if (dropZone) {
          this.rebuildDropZone(dropZone, zoneMatches, question);
        }
      });

      // Update status after restoration
      if (statusDiv) {
        const totalPairs = question.correctAnswers ? question.correctAnswers.length : 0;
        statusDiv.textContent = `Đã nối: ${matches.length} cặp. ${matches.length === totalPairs ? 'Hoàn thành!' : 'Tiếp tục kéo các thiết bị còn lại.'}`;
        statusDiv.style.color = matches.length === totalPairs ? '#10b981' : '#3b82f6';
      }
    }

    const updateStatus = () => {
      if (matches.length === 0) {
        statusDiv.textContent = 'Kéo thiết bị từ bên trái và thả vào chức năng tương ứng bên phải.';
        statusDiv.style.color = '#64748b';
      } else {
        const totalPairs = question.correctAnswers ? question.correctAnswers.length : 0;
        statusDiv.textContent = `Đã nối: ${matches.length} cặp. ${matches.length === totalPairs ? 'Hoàn thành!' : 'Tiếp tục kéo các thiết bị còn lại.'}`;
        statusDiv.style.color = matches.length === totalPairs ? '#10b981' : '#3b82f6';
      }
    };

    // Drag events for draggable items (left side)
    draggableItems.forEach(item => {
      item.addEventListener('dragstart', (e) => {
        draggedElement = item;
        item.style.opacity = '0.5';
        item.style.cursor = 'grabbing';
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', item.dataset.item);
      });

      item.addEventListener('dragend', (e) => {
        item.style.opacity = '1';
        item.style.cursor = 'grab';
        draggedElement = null;
      });
    });

    // Drop events for drop zones (right side)
    dropZones.forEach(zone => {
      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        zone.style.background = '#dbeafe';
        zone.style.borderColor = '#3b82f6';
        zone.style.transform = 'scale(1.02)';
      });

      zone.addEventListener('dragleave', (e) => {
        zone.style.background = '#f8fafc';
        zone.style.borderColor = '#d1d5db';
        zone.style.transform = 'scale(1)';
      });

      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.style.background = '#f8fafc';
        zone.style.borderColor = '#d1d5db';
        zone.style.transform = 'scale(1)';

        const draggedItemId = e.dataTransfer.getData('text/plain');
        const sourceZoneId = e.dataTransfer.getData('source-zone');
        const draggedItemText = e.dataTransfer.getData('item-text') || '';

        if (!draggedItemId) return;

        const targetId = zone.dataset.target;
        const targetText = zone.dataset.text;

        // Find the dragged item's text if not provided
        let itemText = draggedItemText;
        if (!itemText) {
          if (draggedElement) {
            itemText = draggedElement.dataset.text || '';
          } else {
            // Try to find the item text from the source zone
            const sourceMatch = matches.find(m => m.left === draggedItemId);
            if (sourceMatch) {
              const sourceZone = document.querySelector(`#dropZones .drop-zone[data-target="${sourceMatch.right}"]`);
              if (sourceZone) {
                const sourceDroppedItem = sourceZone.querySelector('.draggable-from-right');
                if (sourceDroppedItem) {
                  itemText = sourceDroppedItem.dataset.text || '';
                }
              }
            }
          }
        }

        if (sourceZoneId && sourceZoneId !== targetId) {
          // This is dragging from one zone to another
          const sourceZone = document.querySelector(`#dropZones .drop-zone[data-target="${sourceZoneId}"]`);

          // Remove existing match for this dragged item
          matches = matches.filter(match => match.left !== draggedItemId);

          // Add new match
          matches.push({
            left: draggedItemId,
            right: targetId
          });

          // Clear source zone and rebuild it with remaining items
          if (sourceZone) {
            const sourceZoneMatches = matches.filter(m => m.right === sourceZoneId);
            if (sourceZoneMatches.length === 0) {
              this.clearDropZone(sourceZone);
            } else {
              // Rebuild source zone with remaining items
              this.rebuildDropZone(sourceZone, sourceZoneMatches, question);
            }
          }

          // Rebuild target zone with all items including the new one
          const targetZoneMatches = matches.filter(m => m.right === targetId);
          this.rebuildDropZone(zone, targetZoneMatches, question);

        } else {
          // This is dragging from left side or same zone
          // Remove existing match for this dragged item (if any)
          matches = matches.filter(match => match.left !== draggedItemId);

          // Add new match (allow multiple items in same zone)
          matches.push({
            left: draggedItemId,
            right: targetId
          });

          // Rebuild target zone with all items
          const targetZoneMatches = matches.filter(m => m.right === targetId);
          this.rebuildDropZone(zone, targetZoneMatches, question);

          // Hide the dragged item if it's from left side
          if (draggedElement && draggedElement.classList.contains('draggable-item')) {
            draggedElement.style.display = 'none';
          }
        }

        // Update status
        updateStatus();

        // Store matches for answer checking
        this.currentMatches = matches;
        // Auto-save after matching change
        this.autoSaveCurrentAnswer();
      });
    });

    // Initialize status
    updateStatus();

    // Update status with restored matches
    if (matches.length > 0) {
      const totalPairs = question.correctAnswers ? question.correctAnswers.length : 0;
      statusDiv.textContent = `Đã nối: ${matches.length} cặp. ${matches.length === totalPairs ? 'Hoàn thành!' : 'Tiếp tục kéo các thiết bị còn lại.'}`;
      statusDiv.style.color = matches.length === totalPairs ? '#10b981' : '#3b82f6';
    }
  }

  rebuildDropZone(zone, zoneMatches, question) {
    const droppedItem = zone.querySelector('.dropped-item');
    const emptyPlaceholder = zone.querySelector('.empty-placeholder');

    if (zoneMatches.length === 0) {
      // Clear the zone if no matches
      this.clearDropZone(zone);
      return;
    }

    // Hide empty placeholder, show dropped item
    emptyPlaceholder.style.display = 'none';
    droppedItem.style.display = 'flex';
    droppedItem.style.flexDirection = 'column';
    droppedItem.style.gap = '0.5rem';

    // Clear existing content
    droppedItem.innerHTML = '';

    // Add all items for this zone
    zoneMatches.forEach(match => {
      // Get item text and image from question data instead of DOM to avoid cross-contamination
      const leftItem = question.leftItems.find(item => item.id === match.left);
      const itemText = leftItem ? leftItem.text : match.left;
      const itemImage = leftItem ? leftItem.image : null;

      const itemDiv = document.createElement('div');
      itemDiv.className = 'draggable-from-right';
      itemDiv.draggable = true;
      itemDiv.dataset.item = match.left;
      itemDiv.dataset.text = itemText;
      itemDiv.dataset.sourceZone = zone.dataset.target;
      itemDiv.style.cssText = `
        background: linear-gradient(135deg, #10b981, #34d399);
        color: white;
        border-radius: 6px;
        padding: 0.5rem 0.75rem;
        cursor: grab;
        transition: all 0.2s;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        user-select: none;
        width: 100%;
      `;
      itemDiv.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span style="background: rgba(255,255,255,0.2);
                         width: 16px;
                         height: 16px;
                         border-radius: 50%;
                         display: flex;
                         align-items: center;
                         justify-content: center;
                         font-size: 0.6rem;
                         font-weight: bold;">⋮⋮</span>
            ${itemText ? `<span style="font-size: 0.9rem; font-weight: 500;">${itemText}</span>` : ''}
            ${itemImage ? `<img src="${itemImage}" alt="" style="max-width: 40px; max-height: 30px; object-fit: contain;" />` : ''}
          </div>
          <span style="background: rgba(255,255,255,0.2);
                       width: 16px;
                       height: 16px;
                       border-radius: 50%;
                       display: flex;
                       align-items: center;
                       justify-content: center;
                       font-size: 0.6rem;
                       font-weight: bold;">✓</span>
        </div>
      `;

      droppedItem.appendChild(itemDiv);
      this.addDragListenersToDroppedItem(itemDiv);
    });

    // Update zone styling to occupied state
    zone.style.background = '#d1fae5';
    zone.style.borderColor = '#10b981';
    zone.style.borderStyle = 'solid';
    zone.style.transform = 'scale(1)';

    // Remove any animation classes
    zone.style.animation = '';
  }

  updateDropZoneVisual(zone, itemText, itemId, rowId = null) {
    const droppedItem = zone.querySelector('.dropped-item');
    const emptyPlaceholder = zone.querySelector('.empty-placeholder');

    // First, clear any existing content
    droppedItem.innerHTML = '';

    // Hide empty placeholder, show dropped item
    emptyPlaceholder.style.display = 'none';
    droppedItem.style.display = 'flex';

    // Create the new dropped item content
    const sourceZone = zone.dataset.target || rowId || '';
    droppedItem.innerHTML = `
      <div class="draggable-from-right"
           draggable="true"
           data-item="${itemId}"
           data-text="${itemText}"
           data-source-zone="${sourceZone}"
           data-row="${rowId || ''}"
           style="background: linear-gradient(135deg, #10b981, #34d399);
                  color: white;
                  border-radius: 6px;
                  padding: 0.5rem 0.75rem;
                  cursor: grab;
                  transition: all 0.2s;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                  user-select: none;
                  width: 100%;">
        <div style="display: flex; align-items: center; gap: 0.5rem; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <span style="background: rgba(255,255,255,0.2);
                         width: 16px;
                         height: 16px;
                         border-radius: 50%;
                         display: flex;
                         align-items: center;
                         justify-content: center;
                         font-size: 0.6rem;
                         font-weight: bold;">⋮⋮</span>
            <span style="font-size: 0.9rem; font-weight: 500;">${itemText}</span>
          </div>
          <span style="background: rgba(255,255,255,0.2);
                       width: 16px;
                       height: 16px;
                       border-radius: 50%;
                       display: flex;
                       align-items: center;
                       justify-content: center;
                       font-size: 0.6rem;
                       font-weight: bold;">✓</span>
        </div>
      </div>
    `;

    // Update zone styling to occupied state
    zone.style.background = '#d1fae5';
    zone.style.borderColor = '#10b981';
    zone.style.borderStyle = 'solid';
    zone.style.transform = 'scale(1)';

    // Remove any animation classes
    zone.style.animation = '';

    // Add drag event listeners to the newly created draggable item
    const newDraggableItem = droppedItem.querySelector('.draggable-from-right');
    if (newDraggableItem) {
      this.addDragListenersToDroppedItem(newDraggableItem);
    }
  }

  addDragListenersToDroppedItem(droppedItem) {
    droppedItem.addEventListener('dragstart', (e) => {
      droppedItem.style.opacity = '0.5';
      droppedItem.style.cursor = 'grabbing';
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', droppedItem.dataset.item);
      e.dataTransfer.setData('source-zone', droppedItem.dataset.sourceZone);
      e.dataTransfer.setData('item-text', droppedItem.dataset.text);
    });

    droppedItem.addEventListener('dragend', (e) => {
      droppedItem.style.opacity = '1';
      droppedItem.style.cursor = 'grab';
    });
  }

  getMatchingDescription(itemText, questionText) {
    // Extract the description for each "Chọn" item from the question text
    const lines = questionText.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes(itemText)) {
        // Return the line that contains this "Chọn" item
        return lines[i];
      }
    }
    return '';
  }

  handleComplexMatchingQuestion(question) {
    const selects = document.querySelectorAll('.complex-matching-select');

    // Initialize matches from currentMatches if available (for restored answers)
    let matches = this.currentMatches && Array.isArray(this.currentMatches) ? [...this.currentMatches] : [];

    // Restore selections if matches were restored
    if (matches.length > 0) {
      matches.forEach(match => {
        const select = document.querySelector(`.complex-matching-select[data-left="${match.left}"]`);
        if (select) {
          select.value = match.right;
        }
      });
    }

    // Add change event listeners to selects
    selects.forEach(select => {
      select.addEventListener('change', (e) => {
        const leftId = select.dataset.left;
        const rightId = e.target.value;

        // Remove existing match for this left item
        matches = matches.filter(m => m.left !== leftId);

        // Add new match if a value is selected
        if (rightId) {
          matches.push({
            left: leftId,
            right: rightId
          });
        }

        // Store matches
        this.currentMatches = matches;

        // Auto-save after change
        this.autoSaveCurrentAnswer();
      });
    });
  }

  clearDropZone(zone) {
    const droppedItem = zone.querySelector('.dropped-item');
    const emptyPlaceholder = zone.querySelector('.empty-placeholder');

    // Clear the dropped item completely
    droppedItem.style.display = 'none';
    droppedItem.innerHTML = '';
    
    // Show the empty placeholder
    emptyPlaceholder.style.display = 'block';
    
    // Reset zone styling to default empty state
    zone.style.background = '#f8fafc';
    zone.style.borderColor = '#d1d5db';
    zone.style.borderStyle = 'dashed';
    zone.style.transform = 'scale(1)';
    
    // Remove any animation classes
    zone.style.animation = '';
  }

  createLeftSideReturnZone() {
    // Create a return zone at the bottom of left side
    const dragSource = document.getElementById('dragSource');
    const returnZone = document.createElement('div');
    returnZone.id = 'leftReturnZone';
    returnZone.className = 'left-return-zone';
    returnZone.innerHTML = `
      <div style="background: #fef3c7; 
                   border: 2px dashed #f59e0b; 
                   border-radius: 8px; 
                   padding: 1rem; 
                   text-align: center; 
                   color: #92400e; 
                   font-size: 0.9rem;
                   min-height: 60px;
                   display: flex; 
                   align-items: center; 
                   justify-content: center;">
        Kéo thiết bị vào đây để trả về
      </div>
    `;
    
    dragSource.appendChild(returnZone);
    
    // Add drop listeners to return zone
    returnZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      returnZone.firstElementChild.style.background = '#fde68a';
      returnZone.firstElementChild.style.borderColor = '#d97706';
      returnZone.firstElementChild.style.transform = 'scale(1.02)';
    });

    returnZone.addEventListener('dragleave', (e) => {
      returnZone.firstElementChild.style.background = '#fef3c7';
      returnZone.firstElementChild.style.borderColor = '#f59e0b';
      returnZone.firstElementChild.style.transform = 'scale(1)';
    });

    returnZone.addEventListener('drop', (e) => {
      e.preventDefault();
      returnZone.firstElementChild.style.background = '#fef3c7';
      returnZone.firstElementChild.style.borderColor = '#f59e0b';
      returnZone.firstElementChild.style.transform = 'scale(1)';

      const itemId = e.dataTransfer.getData('text/plain');
      const sourceZoneId = e.dataTransfer.getData('source-zone');
      
      if (sourceZoneId) {
        // This is an item being dragged back from right side
        this.returnItemToLeftSide(itemId, sourceZoneId);
      }
    });
  }

  returnItemToLeftSide(itemId, sourceZoneId) {
    // Find the original draggable item and show it
    const originalItem = document.querySelector(`#dragSource .draggable-item[data-item="${itemId}"]`);
    if (originalItem) {
      originalItem.style.display = 'block';
    }

    // Clear the drop zone using the helper method
    const sourceZone = document.querySelector(`#dropZones .drop-zone[data-target="${sourceZoneId}"]`);
    if (sourceZone) {
      this.clearDropZone(sourceZone);
    }

    this.currentMatches = this.currentMatches.filter(match => match.left !== itemId);
    
    // Update status
    const statusDiv = document.getElementById('dragDropStatus');
    if (this.currentMatches.length === 0) {
      statusDiv.textContent = 'Kéo thiết bị từ bên trái và thả vào chức năng tương ứng bên phải.';
      statusDiv.style.color = '#64748b';
    } else {
      statusDiv.textContent = `Đã nối: ${this.currentMatches.length} cặp. Tiếp tục kéo các thiết bị còn lại.`;
      statusDiv.style.color = '#3b82f6';
    }
    
    // Auto-save after returning item
    this.autoSaveCurrentAnswer();
  }

  handleStatementJudgementQuestion(question) {
    const statementOptions = document.querySelectorAll('.statement-option');
    
    statementOptions.forEach(option => {
      option.addEventListener('click', () => {
        const statementId = option.dataset.statement;
        const value = option.dataset.value;
        const statementItem = option.closest('.statement-item');
        const options = statementItem.querySelectorAll('.statement-option');

        // Remove previous selection
        options.forEach(opt => {
          opt.classList.remove('selected-true', 'selected-false');
        });

        // Add new selection
        option.classList.add(`selected-${value}`);
        
        // Auto-save after selection change
        this.autoSaveCurrentAnswer();
      });
    });
  }

  handlePassageJudgementQuestion(question) {
    const answerRadios = document.querySelectorAll('.answer-radio');
    const progressCount = document.getElementById('progressCount');
    const progressFillTable = document.getElementById('progressFillTable');
    
    // Update progress function
    const updateProgress = () => {
      const totalQuestions = question.questions.length;
      const answeredQuestions = document.querySelectorAll('.answer-radio:checked').length;
      
      if (progressCount) {
        progressCount.textContent = `${answeredQuestions}/${totalQuestions}`;
      }
      
      if (progressFillTable) {
        const percentage = (answeredQuestions / totalQuestions) * 100;
        progressFillTable.style.width = `${percentage}%`;
      }
    };
    
    // Add event listeners to radio buttons
    answerRadios.forEach(radio => {
      radio.addEventListener('change', () => {
        // Update progress when selection changes
        updateProgress();
        
        // Add visual feedback for the selected row
        const questionRow = radio.closest('.question-row');
        if (questionRow) {
          // Remove previous selection styling
          questionRow.classList.remove('selected-true', 'selected-false');
          
          // Add new selection styling
          if (radio.value === 'true') {
            questionRow.classList.add('selected-true');
          } else if (radio.value === 'false') {
            questionRow.classList.add('selected-false');
          }
        }
        
        // Auto-save after selection change
        this.autoSaveCurrentAnswer();
      });
    });
    
    // Initialize progress
    updateProgress();
    
    // Add hover effects for question rows
    const questionRows = document.querySelectorAll('.question-row');
    questionRows.forEach(row => {
      row.addEventListener('mouseenter', () => {
        if (!row.querySelector('.answer-radio:checked')) {
          row.style.background = '#f0f9ff';
        }
      });
      
      row.addEventListener('mouseleave', () => {
        if (!row.querySelector('.answer-radio:checked')) {
          row.style.background = '';
        }
      });
    });
    
    // Add click handlers for radio labels (better UX)
    const radioLabels = document.querySelectorAll('.radio-label');
    radioLabels.forEach(label => {
      label.addEventListener('click', (e) => {
        e.preventDefault();
        const radioId = label.getAttribute('for');
        const radio = document.getElementById(radioId);
        if (radio) {
          radio.checked = true;
          radio.dispatchEvent(new Event('change'));
        }
      });
    });
  }

  handleImageClickQuestion(question) {
    const questionImage = document.getElementById('questionImage');
    const draggableMarker = document.getElementById('draggableMarker');
    const imageWrapper = questionImage.parentElement;

    let markerPosition = { x: 0, y: 0 };
    let isDragging = false;

    // Calculate scale factor between natural and displayed image
    const getScaleFactor = () => {
      const naturalWidth = questionImage.naturalWidth;
      const displayedWidth = questionImage.getBoundingClientRect().width;
      return naturalWidth > 0 ? displayedWidth / naturalWidth : 1;
    };

    // Convert displayed coordinates to natural image coordinates
    const toNaturalCoords = (displayedX, displayedY) => {
      const scale = getScaleFactor();
      return {
        x: displayedX / scale,
        y: displayedY / scale
      };
    };

    // Click on image to create/move marker
    questionImage.addEventListener('click', (e) => {
      const rect = questionImage.getBoundingClientRect();
      const x = e.clientX - rect.left - 15; // Center the marker (30px width / 2)
      const y = e.clientY - rect.top - 15; // Center the marker (30px height / 2)

      // Constrain to image bounds
      const maxX = rect.width - 30;
      const maxY = rect.height - 30;
      const constrainedX = Math.max(0, Math.min(x, maxX));
      const constrainedY = Math.max(0, Math.min(y, maxY));

      markerPosition = toNaturalCoords(constrainedX, constrainedY);

      draggableMarker.style.display = 'block';
      draggableMarker.style.left = `${constrainedX}px`;
      draggableMarker.style.top = `${constrainedY}px`;

      // Auto-save after placing marker
      this.autoSaveCurrentAnswer();
    });

    // Drag functionality
    draggableMarker.addEventListener('mousedown', (e) => {
      isDragging = true;
      draggableMarker.style.cursor = 'grabbing';
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;

      const rect = questionImage.getBoundingClientRect();
      const x = e.clientX - rect.left - 15;
      const y = e.clientY - rect.top - 15;

      // Constrain to image bounds
      const maxX = rect.width - 30;
      const maxY = rect.height - 30;
      const constrainedX = Math.max(0, Math.min(x, maxX));
      const constrainedY = Math.max(0, Math.min(y, maxY));

      markerPosition = toNaturalCoords(constrainedX, constrainedY);

      draggableMarker.style.left = `${constrainedX}px`;
      draggableMarker.style.top = `${constrainedY}px`;
    });

    document.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        draggableMarker.style.cursor = 'grab';
        // Auto-save after dragging
        this.autoSaveCurrentAnswer();
      }
    });

    // Store scale factor for later use
    questionImage.dataset.scaleFactor = getScaleFactor();

    // Update scale factor on window resize
    window.addEventListener('resize', () => {
      questionImage.dataset.scaleFactor = getScaleFactor();
    });
  }

  updateOrderingNumbers() {
    const items = document.querySelectorAll('.ordering-item');
    items.forEach((item, index) => {
      const numberElement = item.querySelector('.item-number');
      if (numberElement) {
        numberElement.textContent = index + 1;
      }
    });
  }

  getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.ordering-item:not(.dragging)')];
    
    return draggableElements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      
      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }

  handleTableQuestion(question) {
    const draggableItems = document.querySelectorAll('.table-option');
    const dropZones = document.querySelectorAll('.drop-zone');

    // Initialize table matches with existing currentMatches if available (for restored answers)
    let tableMatches = this.currentMatches && Array.isArray(this.currentMatches) ? [...this.currentMatches] : [];
    let draggedElement = null;

    // Restore visual state if matches were restored
    if (tableMatches.length > 0) {
      tableMatches.forEach(match => {
        const dropZone = document.querySelector(`.drop-zone[data-row="${match.row}"]`);
        if (dropZone) {
          // Update drop zone
          this.updateDropZoneVisual(dropZone, match.columnText || match.column, match.column, match.row);
        }
      });
    }

    // Drag events for draggable items
    draggableItems.forEach(item => {
      item.addEventListener('dragstart', (e) => {
        draggedElement = item;
        item.style.opacity = '0.5';
        item.style.cursor = 'grabbing';
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', item.dataset.item);
        e.dataTransfer.setData('item-text', item.dataset.text);
      });

      item.addEventListener('dragend', (e) => {
        item.style.opacity = '1';
        item.style.cursor = 'grab';
        draggedElement = null;
      });
    });

    // Drop events for drop zones
    dropZones.forEach(zone => {
      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        zone.style.background = '#dbeafe';
        zone.style.borderColor = '#3b82f6';
        zone.style.transform = 'scale(1.02)';
      });

      zone.addEventListener('dragleave', (e) => {
        zone.style.background = '#f8fafc';
        zone.style.borderColor = '#d1d5db';
        zone.style.transform = 'scale(1)';
      });

      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.style.background = '#f8fafc';
        zone.style.borderColor = '#d1d5db';
        zone.style.transform = 'scale(1)';

        const draggedItemId = e.dataTransfer.getData('text/plain');
        const itemText = e.dataTransfer.getData('item-text') || '';

        if (!draggedItemId) return;

        const targetRow = zone.dataset.row;

        // Check if this row already has a match
        const existingMatch = tableMatches.find(m => m.row === targetRow);
        if (existingMatch) {
          // Remove existing match
          tableMatches = tableMatches.filter(m => m.row !== targetRow);
        }

        // Add new match
        tableMatches.push({
          row: targetRow,
          column: draggedItemId,
          columnText: itemText
        });

        // Update drop zone
        this.updateDropZoneVisual(zone, itemText, draggedItemId, targetRow);

        // Store matches
        this.currentMatches = tableMatches;

        // Auto-save after drop
        this.autoSaveCurrentAnswer();
      });
    });

    // Handle returning items from drop zones
    const returnZone = document.getElementById('leftSideReturnZone');
    if (returnZone) {
      returnZone.addEventListener('drop', (e) => {
        e.preventDefault();
        const draggedItemId = e.dataTransfer.getData('text/plain');
        if (draggedItemId) {
          // Find and remove the match
          tableMatches = tableMatches.filter(m => m.column !== draggedItemId);

          // Clear the drop zone
          const dropZone = document.querySelector(`.drop-zone[data-row="${draggedItemId}"]`);
          if (dropZone) {
            this.clearDropZone(dropZone);
          }

          // Store matches
          this.currentMatches = tableMatches;

          // Auto-save after returning
          this.autoSaveCurrentAnswer();
        }
      });
    }
  }

  autoSaveCurrentAnswer() {
    const originalQuestion = this.currentQuiz.questions[this.currentQuestionIndex];
    let userAnswer = [];

    // Collect user answer based on question type
    switch (originalQuestion.type) {
      case 'single_choice':
      case 'true_false':
      case 'multiple_choice':
        const selectedOptions = document.querySelectorAll('.option-item.selected');
        userAnswer = Array.from(selectedOptions).map(item => item.dataset.option);
        break;
        
      case 'ordering':
        // Get order from dropdown selects
        const orderSelects = document.querySelectorAll('.order-select');
        const orderMap = new Map();
        let hasValidOrder = false;

        orderSelects.forEach(select => {
          const itemId = select.dataset.item;
          const order = parseInt(select.value);
          if (!isNaN(order) && order > 0) {
            orderMap.set(itemId, order);
            hasValidOrder = true;
          }
        });

        // Only create userAnswer if at least one valid order is selected
        if (hasValidOrder) {
          // Sort items by their selected order
          const sortedItems = Array.from(orderMap.entries())
            .sort((a, b) => a[1] - b[1])
            .map(entry => entry[0]);

          userAnswer = sortedItems;
        } else {
          userAnswer = [];
        }
        break;
        
      case 'matching':
        if (this.currentMatches && this.currentMatches.length > 0) {
          userAnswer = this.currentMatches.map(match => `${match.left}-${match.right}`);
        }
        break;
        
      case 'statement_judgement':
        const selectedStatements = document.querySelectorAll('.statement-option.selected-true, .statement-option.selected-false');
        userAnswer = Array.from(selectedStatements).map(option => ({
          statement: option.dataset.statement,
          answer: option.classList.contains('selected-true')
        }));
        break;

      case 'table':
        if (this.currentMatches && this.currentMatches.length > 0) {
          userAnswer = this.currentMatches.map(match => ({
            row: match.row,
            column: match.column
          }));
        }
        break;

      case 'passage_judgement':
        const selectedRadios = document.querySelectorAll('.answer-radio:checked');
        userAnswer = Array.from(selectedRadios).map(radio => {
          // Extract question ID from the radio name attribute
          const nameAttr = radio.getAttribute('name');
          const questionId = nameAttr.replace('question_', '');
          return {
            questionId: questionId,
            answer: radio.value
          };
        });
        break;

      case 'image_click':
        const draggableMarker = document.getElementById('draggableMarker');
        const questionImage = document.getElementById('questionImage');
        if (draggableMarker && draggableMarker.style.display !== 'none' && questionImage) {
          const displayedX = parseInt(draggableMarker.style.left);
          const displayedY = parseInt(draggableMarker.style.top);

          // Convert displayed coordinates to natural image coordinates
          const naturalWidth = questionImage.naturalWidth;
          const displayedWidth = questionImage.getBoundingClientRect().width;
          const scale = naturalWidth > 0 ? displayedWidth / naturalWidth : 1;

          const naturalX = displayedX / scale;
          const naturalY = displayedY / scale;

          userAnswer = [{ x: naturalX, y: naturalY }];
        }
        break;
    }
    
    // Store user answer if not empty
    if (userAnswer.length > 0) {
      this.userAnswers[this.currentQuestionIndex] = userAnswer;
    }
  }

  submitCurrentAnswer() {
    // If the button is currently showing "Kết thúc", it means the user wants to end the quiz
    if (this.submitAnswer.textContent === 'Kết thúc') {
      this.endQuiz();
      return;
    }

    const originalQuestion = this.currentQuiz.questions[this.currentQuestionIndex];
    let userAnswer = [];

    // Collect current answer from DOM before navigation
    this.autoSaveCurrentAnswer();
    userAnswer = this.userAnswers[this.currentQuestionIndex] || [];

    // Validate answer (only in training mode, allow skipping in testing/practice mode)
    if (this.quizMode === 'training') {
      switch (originalQuestion.type) {
        case 'single_choice':
        case 'true_false':
        case 'multiple_choice':
          if (userAnswer.length === 0) {
            this.showAlert('Cảnh báo', 'Vui lòng chọn ít nhất một đáp án!', 'warning');
            return;
          }
          break;

        case 'ordering':
          const totalItems = originalQuestion.answers ? originalQuestion.answers.length : 0;
          if (userAnswer.length < totalItems) {
            this.showAlert('Cảnh báo', `Vui lòng sắp xếp tất cả ${totalItems} mục!`, 'warning');
            return;
          }
          break;

        case 'matching':
          if (!userAnswer || userAnswer.length === 0) {
            this.showAlert('Cảnh báo', 'Vui lòng nối các cặp phù hợp!', 'warning');
            return;
          }
          break;

        case 'table':
          if (!userAnswer || userAnswer.length === 0) {
            this.showAlert('Cảnh báo', 'Vui lòng chọn ít nhất một đáp án!', 'warning');
            return;
          }
          break;

        case 'statement_judgement':
          if (userAnswer.length === 0) {
            this.showAlert('Cảnh báo', 'Vui lòng chọn đáp án cho các câu nhận định!', 'warning');
            return;
          }
          break;
          
        case 'passage_judgement':
          if (userAnswer.length === 0) {
            this.showAlert('Cảnh báo', 'Vui lòng chọn đáp án cho các câu hỏi!', 'warning');
            return;
          }
          break;

        case 'image_click':
          if (!userAnswer || userAnswer.length === 0) {
            this.showAlert('Cảnh báo', 'Vui lòng nhấp vào ảnh để tạo điểm đánh dấu!', 'warning');
            return;
          }
          break;

        default:
          this.showAlert('Lỗi', 'Loại câu hỏi chưa được hỗ trợ!', 'error');
          return;
      }
    }

    // Handle different quiz modes
    if (this.quizMode === 'training') {
      // Training mode: show result and next button
      const isCorrect = this.checkAnswer(originalQuestion, userAnswer);
      this.showAnswerResult(isCorrect, originalQuestion);
      
      const isLastQuestion = this.currentQuestionIndex === this.currentQuiz.questions.length - 1;
      
      if (isLastQuestion) {
        // Last question in training: show Kết thúc, hide navigation
        this.submitAnswer.textContent = 'Kết thúc';
        this.submitAnswer.style.display = 'inline-block';
        this.nextQuestion.style.display = 'none';
        this.prevQuestion.style.display = 'none';
      } else {
        // Not last question: show next button
        this.submitAnswer.style.display = 'none';
        this.nextQuestion.style.display = 'inline-block';
        if (this.currentQuestionIndex > 0) {
          this.prevQuestion.style.display = 'inline-block';
        }
      }
    } else if (this.quizMode === 'testing' || this.quizMode === 'practice') {
      // Testing/practice mode: go to next question directly without showing result
      if (this.currentQuestionIndex === this.currentQuiz.questions.length - 1) {
        // Last question: show "Kết thúc" button, don't end quiz automatically
        this.submitAnswer.textContent = 'Kết thúc';
        this.submitAnswer.style.display = 'inline-block';
        
        // Hide navigation as requested
        this.nextQuestion.style.display = 'none';
        this.prevQuestion.style.display = 'none';
      } else {
        // Not last question: load next question directly
        this.loadNextQuestion();
      }
    }
  }

  async submitQuiz() {
    const confirmed = await this.showConfirmation(
      'Xác nhận nộp bài',
      'Bạn có chắc muốn nộp bài? Sau khi nộp bài, bạn sẽ không thể thay đổi câu trả lời.',
      '📝',
      false
    );

    if (confirmed) {
      this.showQuizResults();
    } else {
      // User cancelled, show the submit button again
      this.submitAnswer.style.display = 'inline-block';
    }
  }

  checkAnswer(question, userAnswer) {
    switch (question.type) {
      case 'single_choice':
      case 'true_false':
        return userAnswer.length === 1 && question.correctAnswers.includes(userAnswer[0]);
        
      case 'multiple_choice':
        // Check if all selected answers are correct and no correct answers are missed
        const userSet = new Set(userAnswer);
        const correctSet = new Set(question.correctAnswers);
        return userSet.size === correctSet.size && 
               [...userSet].every(answer => correctSet.has(answer));
        
      case 'ordering':
        // Check if the order matches exactly
      const isCorrect = userAnswer.length === question.correctAnswers.length &&
                         userAnswer.every((id, index) => id === question.correctAnswers[index]);
        return isCorrect;
        
      case 'matching':
        // Check if all matches are correct
        const userMatches = userAnswer.map(answer => {
          const [left, right] = answer.split('-');
          return { left, right };
        });

        const correctMatches = question.correctAnswers;
        if (userMatches.length !== correctMatches.length) return false;

        return userMatches.every(userMatch =>
          correctMatches.some(correctMatch =>
            userMatch.left === correctMatch.left && userMatch.right === correctMatch.right
          )
        );

      case 'table':
        // Check if all table selections are correct
        const correctTableAnswers = question.correctAnswers;
        if (userAnswer.length !== correctTableAnswers.length) return false;

        return userAnswer.every(userSelection =>
          correctTableAnswers.some(correct =>
            userSelection.row === correct.row && userSelection.column === correct.column
          )
        );

      case 'statement_judgement':
        // Check each statement judgment
        return userAnswer.every(answer => {
          const statements = question.answers || question["row answers"];
          const statement = statements.find(s => s.id === answer.statement);
          return statement && statement.correctAnswers === answer.answer;
        });

      case 'image_click':
        // Check if the marker position is within the correct area
        if (userAnswer.length === 1 && question.correctAnswers && question.correctAnswers.length > 0) {
          const marker = userAnswer[0];
          const correctArea = question.correctAnswers[0];

          // Check if marker center is within the correct area
          const markerCenterX = marker.x + 15; // 15 is half of marker width (30px)
          const markerCenterY = marker.y + 15; // 15 is half of marker height (30px)

          return markerCenterX >= correctArea.x &&
                 markerCenterX <= correctArea.x + correctArea.width &&
                 markerCenterY >= correctArea.y &&
                 markerCenterY <= correctArea.y + correctArea.height;
        }
        return false;

      case 'passage_judgement':
        // Check each question judgment
        return userAnswer.every(answer => {
          const q = question.questions.find(question => question.id === answer.questionId);
          return q && q.correct === (answer.answer === 'true');
        });
        
      default:
        return false;
    }
  }

  showAnswerResult(isCorrect, question) {
    switch (question.type) {
      case 'single_choice':
      case 'true_false':
      case 'multiple_choice':
        this.showChoiceAnswerResult(isCorrect, question);
        break;
        
      case 'ordering':
        this.showOrderingAnswerResult(isCorrect, question);
        break;
        
      case 'matching':
        this.showMatchingAnswerResult(isCorrect, question);
        break;
        
      case 'statement_judgement':
        this.showStatementJudgementAnswerResult(isCorrect, question);
        break;
      case 'image_click':
        this.showImageClickAnswerResult(isCorrect, question);
        break;
      case 'passage_judgement':
        this.showPassageJudgementAnswerResult(isCorrect, question);
        break;
    }
    
    // Add result message
    const resultDiv = document.createElement('div');
    resultDiv.className = `result-message ${isCorrect ? 'correct' : 'incorrect'}`;
    resultDiv.innerHTML = `
      <h4>${isCorrect ? '✅ Chính xác!' : '❌ Chưa chính xác!'}</h4>
    `;
    
    this.questionContainer.appendChild(resultDiv);
  }

  showChoiceAnswerResult(isCorrect, question) {
    const optionItems = document.querySelectorAll('.option-item');
    
    optionItems.forEach(item => {
      const optionId = item.dataset.option;
      const isCorrectOption = question.correctAnswers.includes(optionId);
      
      if (isCorrectOption) {
        item.classList.add('correct');
      } else if (item.classList.contains('selected') && !isCorrectOption) {
        item.classList.add('incorrect');
      }
    });
    
    // Disable further clicking on options after submission
    optionItems.forEach(item => {
      item.style.pointerEvents = 'none';
      item.style.cursor = 'default';
    });
  }

  showOrderingAnswerResult(isCorrect, question) {
    const container = document.getElementById('orderingContainer');
    const orderSelects = container.querySelectorAll('.order-select');

    // Get user's selected order
    const orderMap = new Map();
    orderSelects.forEach(select => {
      const itemId = select.dataset.item;
      const order = select.value ? parseInt(select.value) : null;
      orderMap.set(itemId, order);
    });

    // Sort items by their selected order
    const sortedItems = Array.from(orderMap.entries())
      .sort((a, b) => {
        if (a[1] === null) return 1;
        if (b[1] === null) return -1;
        return a[1] - b[1];
      })
      .map(entry => entry[0]);

    // Highlight correct/incorrect dropdowns
    orderSelects.forEach(select => {
      const itemId = select.dataset.item;
      const userPosition = sortedItems.indexOf(itemId) + 1;
      const correctPosition = question.correctAnswers.indexOf(itemId) + 1;

      select.disabled = true;
      select.style.cursor = 'default';

      if (userPosition === correctPosition) {
        // Correct position - highlight green
        select.style.borderColor = '#10b981';
        select.style.backgroundColor = '#d1fae5';
        select.style.color = '#065f46';
      } else {
        // Incorrect position - highlight red
        select.style.borderColor = '#ef4444';
        select.style.backgroundColor = '#fee2e2';
        select.style.color = '#991b1b';
      }
    });

    // Add a result message explaining the correct order
    const resultDiv = document.createElement('div');
    resultDiv.className = 'ordering-result';
    resultDiv.innerHTML = `
      <div style="margin-top: 1rem; padding: 1rem; background: ${isCorrect ? '#d1fae5' : '#fee2e2'}; border-radius: 8px; border-left: 4px solid ${isCorrect ? '#10b981' : '#ef4444'};">
        <p style="margin: 0; color: ${isCorrect ? '#065f46' : '#991b1b'}; font-weight: 500;">
          ${isCorrect ? '✅ Chính xác! Bạn đã sắp xếp đúng thứ tự.' : '❌ Sai rồi!'}
        </p>
        ${!isCorrect ? `
          <p style="margin: 0.5rem 0 0 0; color: #991b1b; font-size: 0.9rem;">
            <strong>Thứ tự đúng:</strong>
          </p>
          <ol style="margin: 0.5rem 0 0 0; padding-left: 1.5rem; color: #991b1b;">
            ${question.correctAnswers.map((id, index) => {
              const item = question.answers.find(a => a.id === id);
              return `<li style="margin-bottom: 0.25rem;">${item ? item.text : id}</li>`;
            }).join('')}
          </ol>
        ` : ''}
      </div>
    `;
    container.appendChild(resultDiv);
  }

  showMatchingAnswerResult(isCorrect, question) {
    // Check if this is a complex matching question (table layout)
    const isComplexMatching = question.leftItems && question.leftItems.some(item => item.text.includes('Chọn'));
    const complexMatchingTable = document.querySelector('.complex-matching-table');

    if (isComplexMatching && complexMatchingTable) {
      // Handle complex matching (table layout)
      const selects = document.querySelectorAll('.complex-matching-select');

      // Disable all selects
      selects.forEach(select => {
        select.disabled = true;
        const leftId = select.dataset.left;
        const selectedRightId = select.value;

        if (selectedRightId) {
          const isCorrectMatch = question.correctAnswers.some(correct =>
            correct.left === leftId && correct.right === selectedRightId
          );

          // Highlight the select based on correctness
          if (isCorrectMatch) {
            select.style.borderColor = '#10b981';
            select.style.backgroundColor = '#d1fae5';
          } else {
            select.style.borderColor = '#ef4444';
            select.style.backgroundColor = '#fee2e2';
          }
        }
      });

      // Show result message after table
      const correctCount = this.currentMatches ? this.currentMatches.filter(match =>
        question.correctAnswers.some(correct =>
          correct.left === match.left && correct.right === match.right
        )
      ).length : 0;

      const wrapper = document.querySelector('.complex-matching-wrapper');
      if (wrapper) {
        // Remove existing result if any
        const existingResult = wrapper.querySelector('.complex-matching-result');
        if (existingResult) {
          existingResult.remove();
        }

        // Add result message
        const resultDiv = document.createElement('div');
        resultDiv.className = 'complex-matching-result';
        resultDiv.style.marginTop = '1rem';
        resultDiv.innerHTML = `
          <div style="padding: 1rem; background: ${isCorrect ? '#d1fae5' : '#fee2e2'}; border-radius: 8px; border-left: 4px solid ${isCorrect ? '#10b981' : '#ef4444'};">
            <p style="margin: 0; color: ${isCorrect ? '#065f46' : '#991b1b'}; font-weight: 600;">
              ${isCorrect ? '✅ Hoàn thành! Bạn đã chọn đúng tất cả các đáp án.' : `⚠️ Đúng ${correctCount}/${question.correctAnswers.length} đáp án.`}
            </p>
            ${!isCorrect ? `
              <p style="margin: 0.5rem 0 0 0; color: #64748b; font-size: 0.9rem;">
                Đáp án đúng: ${question.correctAnswers.map(match => {
                  const leftItem = question.leftItems.find(item => item.id === match.left);
                  const rightItem = question.rightItems.find(item => item.id === match.right);
                  return `${leftItem?.text || match.left} → ${rightItem?.text || match.right}`;
                }).join(', ')}
              </p>
            ` : ''}
          </div>
        `;
        wrapper.appendChild(resultDiv);
      }
      return;
    }

    // Handle standard drag-drop matching
    const dropZones = document.querySelectorAll('.drop-zone');
    const statusDiv = document.getElementById('dragDropStatus');

    // Disable further dragging
    const draggableItems = document.querySelectorAll('.draggable-item');
    const draggableFromRight = document.querySelectorAll('.draggable-from-right');

    draggableItems.forEach(item => {
      item.draggable = false;
      item.style.cursor = 'default';
    });

    draggableFromRight.forEach(item => {
      item.draggable = false;
      item.style.cursor = 'default';
    });

    // Hide return zone
    const returnZone = document.getElementById('leftReturnZone');
    if (returnZone) {
      returnZone.style.display = 'none';
    }

    // Update drop zones with correct/incorrect colors (handle multiple items per zone)
    dropZones.forEach(zone => {
      const targetId = zone.dataset.target;
      const droppedItem = zone.querySelector('.dropped-item');
      const emptyPlaceholder = zone.querySelector('.empty-placeholder');

      if (droppedItem.style.display === 'flex' && droppedItem.querySelector('.draggable-from-right')) {
        // Find all matches for this zone
        const zoneMatches = this.currentMatches ? this.currentMatches.filter(m => m.right === targetId) : [];

        if (zoneMatches.length > 0) {
          // Check if all matches in this zone are correct
          const allCorrect = zoneMatches.every(match =>
            question.correctAnswers.some(correct =>
              correct.left === match.left && correct.right === match.right
            )
          );

          // Update zone background based on overall correctness
          if (allCorrect) {
            zone.style.background = '#d1fae5';
            zone.style.borderColor = '#10b981';
          } else {
            zone.style.background = '#fee2e2';
            zone.style.borderColor = '#ef4444';
          }

          // Update each individual item in the zone
          const draggableElements = droppedItem.querySelectorAll('.draggable-from-right');
          draggableElements.forEach(draggableElement => {
            const itemId = draggableElement.dataset.item;
            const isCorrectMatch = question.correctAnswers.some(correct =>
              correct.left === itemId && correct.right === targetId
            );

            if (isCorrectMatch) {
              draggableElement.style.background = 'linear-gradient(135deg, #10b981, #34d399)';
            } else {
              draggableElement.style.background = 'linear-gradient(135deg, #ef4444, #f87171)';
            }
          });
        }
      } else {
        // Show correct answers for empty zones (may be multiple)
        const correctMatches = question.correctAnswers.filter(correct => correct.right === targetId);
        if (correctMatches.length > 0) {
          emptyPlaceholder.style.display = 'none';
          droppedItem.style.display = 'flex';
          droppedItem.style.flexDirection = 'column';
          droppedItem.style.gap = '0.5rem';
          droppedItem.innerHTML = '';

          correctMatches.forEach(correctMatch => {
            const leftItem = question.leftItems.find(item => item.id === correctMatch.left);
            const itemDiv = document.createElement('div');
            itemDiv.style.cssText = `
              background: linear-gradient(135deg, #6b7280, #9ca3af);
              color: white;
              border-radius: 6px;
              padding: 0.5rem 0.75rem;
              display: flex;
              align-items: center;
              gap: 0.5rem;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
              opacity: 0.7;
              width: 100%;
            `;
            itemDiv.innerHTML = `
              <div style="display: flex; align-items: center; gap: 0.5rem; justify-content: space-between;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                  <span style="background: rgba(255,255,255,0.2);
                               width: 16px;
                               height: 16px;
                               border-radius: 50%;
                               display: flex;
                               align-items: center;
                               justify-content: center;
                               font-size: 0.6rem;
                               font-weight: bold;">?</span>
                  <span style="font-size: 0.9rem; font-weight: 500;">${leftItem?.text || correctMatch.left}</span>
                </div>
                <span style="background: rgba(255,255,255,0.2);
                             width: 16px;
                             height: 16px;
                             border-radius: 50%;
                             display: flex;
                             align-items: center;
                             justify-content: center;
                             font-size: 0.6rem;
                             font-weight: bold;">✓</span>
              </div>
            `;
            droppedItem.appendChild(itemDiv);
          });

          zone.style.background = '#f3f4f6';
          zone.style.borderColor = '#9ca3af';
          zone.style.borderStyle = 'solid';
        }
      }
    });

    // Show result message
    const correctCount = this.currentMatches ? this.currentMatches.filter(match =>
      question.correctAnswers.some(correct =>
        correct.left === match.left && correct.right === match.right
      )
    ).length : 0;

    if (statusDiv) {
      statusDiv.innerHTML = `
        <div style="padding: 1rem; background: ${isCorrect ? '#d1fae5' : '#fee2e2'}; border-radius: 8px; border-left: 4px solid ${isCorrect ? '#10b981' : '#ef4444'};">
          <p style="margin: 0; color: ${isCorrect ? '#065f46' : '#991b1b'}; font-weight: 600;">
            ${isCorrect ? '✅ Hoàn thành! Bạn đã kéo thả đúng tất cả các cặp.' : `⚠️ Đúng ${correctCount}/${question.correctAnswers.length} cặp.`}
          </p>
          ${!isCorrect ? `
            <p style="margin: 0.5rem 0 0 0; color: #64748b; font-size: 0.9rem;">
              Các cặp đúng: ${question.correctAnswers.map(match => {
                const leftItem = question.leftItems.find(item => item.id === match.left);
                const rightItem = question.rightItems.find(item => item.id === match.right);
                return `${leftItem?.text || match.left} → ${rightItem?.text || match.right}`;
              }).join(', ')}
            </p>
          ` : ''}
        </div>
      `;
    }
  }

  showStatementJudgementAnswerResult(isCorrect, question) {
    const statementItems = document.querySelectorAll('.statement-item');
    
    statementItems.forEach(item => {
      const statementId = item.dataset.statement;
      const statements = question.answers || question["row answers"];
      const statement = statements.find(s => s.id === statementId);
      const selectedOption = item.querySelector('.statement-option.selected-true, .statement-option.selected-false');
      
      if (statement) {
        const correctValue = statement.correctAnswers ? 'true' : 'false';
        const correctOption = item.querySelector(`.statement-option[data-value="${correctValue}"]`);
        
        if (selectedOption) {
          const isCorrect = statement.correctAnswers === (selectedOption.dataset.value === 'true');
          
          if (isCorrect) {
            selectedOption.classList.add('correct');
          } else {
            selectedOption.classList.add('incorrect');
            // Highlight the correct answer
            if (correctOption) {
              correctOption.classList.add('correct');
            }
          }
        } else {
          // No selection - show the correct answer
          if (correctOption) {
            correctOption.classList.add('correct');
          }
        }
      }
    });
    
    // Disable further clicking
    statementItems.forEach(item => {
      const options = item.querySelectorAll('.statement-option');
      options.forEach(option => {
        option.style.pointerEvents = 'none';
        option.style.cursor = 'default';
      });
    });
  }

  showPassageJudgementAnswerResult(isCorrect, question) {
    const questionRows = document.querySelectorAll('.question-row');
    
    questionRows.forEach(row => {
      const questionId = row.dataset.question;
      const q = question.questions.find(question => question.id === questionId);
      const selectedRadio = row.querySelector('.answer-radio:checked');
      
      if (q && selectedRadio) {
        const isCorrectAnswer = q.correct === (selectedRadio.value === 'true');
        const selectedLabel = selectedRadio.nextElementSibling;
        
        if (isCorrectAnswer) {
          selectedLabel.classList.add('correct');
          row.style.background = 'linear-gradient(135deg, #f0fdf4, #dcfce7)';
          row.style.borderLeft = '4px solid #10b981';
        } else {
          selectedLabel.classList.add('incorrect');
          row.style.background = 'linear-gradient(135deg, #fef2f2, #fee2e2)';
          row.style.borderLeft = '4px solid #ef4444';
        }
      }
    });
    
    // Disable further clicking
    const allRadios = document.querySelectorAll('.answer-radio');
    const allLabels = document.querySelectorAll('.radio-label');
    
    allRadios.forEach(radio => {
      radio.disabled = true;
    });
    
    allLabels.forEach(label => {
      label.style.pointerEvents = 'none';
      label.style.cursor = 'default';
    });
  }

  showImageClickAnswerResult(isCorrect, question) {
    const questionImage = document.getElementById('questionImage');
    const draggableMarker = document.getElementById('draggableMarker');
    const imageWrapper = questionImage.parentElement;

    // Disable further interaction
    questionImage.style.cursor = 'default';
    draggableMarker.style.cursor = 'default';
    draggableMarker.draggable = false;

    // Calculate scale factor
    const getScaleFactor = () => {
      const naturalWidth = questionImage.naturalWidth;
      const displayedWidth = questionImage.getBoundingClientRect().width;
      return naturalWidth > 0 ? displayedWidth / naturalWidth : 1;
    };

    const scale = getScaleFactor();

    // Convert natural coordinates to displayed coordinates
    const toDisplayedCoords = (naturalX, naturalY, naturalWidth, naturalHeight) => {
      return {
        x: naturalX * scale,
        y: naturalY * scale,
        width: naturalWidth * scale,
        height: naturalHeight * scale
      };
    };

    // Show the correct area
    if (question.correctAnswers && question.correctAnswers.length > 0) {
      const correctArea = question.correctAnswers[0];
      const displayedArea = toDisplayedCoords(correctArea.x, correctArea.y, correctArea.width, correctArea.height);

      const correctAreaDiv = document.createElement('div');
      correctAreaDiv.style.cssText = `
        position: absolute;
        left: ${displayedArea.x}px;
        top: ${displayedArea.y}px;
        width: ${displayedArea.width}px;
        height: ${displayedArea.height}px;
        border: 3px solid #10b981;
        background: rgba(16, 185, 129, 0.2);
        pointer-events: none;
        z-index: 5;
      `;

      // Add label
      const label = document.createElement('div');
      label.style.cssText = `
        position: absolute;
        top: -30px;
        left: 50%;
        transform: translateX(-50%);
        background: #10b981;
        color: white;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: bold;
        white-space: nowrap;
      `;
      label.textContent = 'Đáp án đúng';
      correctAreaDiv.appendChild(label);

      imageWrapper.appendChild(correctAreaDiv);
    }

    // Change marker color based on correctness
    if (isCorrect) {
      draggableMarker.style.background = '#10b981';
      draggableMarker.style.borderColor = '#ffffff';
    } else {
      draggableMarker.style.background = '#ef4444';
      draggableMarker.style.borderColor = '#ffffff';
    }
  }

  loadNextQuestion() {
    // Do NOT auto-save when navigating - answers are already saved when user interacts
    // this.autoSaveCurrentAnswer();

    this.currentQuestionIndex++;

    if (this.currentQuestionIndex < this.currentQuiz.questions.length) {
      this.loadQuestion();
    } else {
      // Stay at the last question and ensure "Kết thúc" button is shown
      this.currentQuestionIndex = this.currentQuiz.questions.length - 1;
      this.submitAnswer.textContent = 'Kết thúc';
      this.submitAnswer.style.display = 'inline-block';
      this.nextQuestion.style.display = 'none';
      this.prevQuestion.style.display = 'none';
    }
  }

  loadPreviousQuestion() {
    // Do NOT auto-save when navigating - answers are already saved when user interacts
    // this.autoSaveCurrentAnswer();

    if (this.currentQuestionIndex > 0) {
      this.currentQuestionIndex--;
      this.loadQuestion();
    }
  }

  async saveResultToBackend(score, answers) {
    try {
      const userData = JSON.parse(localStorage.getItem('userData'));
      if (!userData) {
        console.error('No user data found');
        return;
      }

      const typeExamMap = {
        'training': 'TRAINING',
        'testing': 'TESTING',
        'practice': 'PRACTICE'
      };

      // Calculate time taken
      const timeTaken = this.quizStartTime ? Date.now() - this.quizStartTime : 0;
      const minutes = Math.floor(timeTaken / 60000);
      const seconds = Math.floor((timeTaken % 60000) / 1000);
      const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;

      // Extract level from quizId or title
      let quizLevel = 1;
      if (this.currentQuiz.quizId) {
        const levelMatch = this.currentQuiz.quizId.match(/quiz_(\d+)/);
        if (levelMatch) {
          quizLevel = parseInt(levelMatch[1]);
        }
      }

      const resultData = {
        studentName: userData.fullName,
        typeExam: typeExamMap[this.quizMode] || 'TRAINING',
        class: userData.class,
        school: userData.school,
        ic3Level: parseInt(this.selectedLevel) || 1,
        level: quizLevel,
        score: score,
        time: timeString,
        answers: answers
      };

      const response = await fetch('https://thdd.onrender.com/api/results/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(resultData)
      });

      if (response.ok) {
        console.log('Result saved successfully to backend');
      } else {
        console.error('Failed to save result to backend');
      }
    } catch (error) {
      console.error('Error saving result to backend:', error);
    }
  }

  showQuizResults() {
    this.isShowingResults = true;

    let correctCount = 0;
    const answeredCount = this.userAnswers.filter(answer => answer && answer.length > 0).length;
    const unansweredCount = this.currentQuiz.questions.length - answeredCount;

    this.userAnswers.forEach((answer, index) => {
      if (answer && this.checkAnswer(this.currentQuiz.questions[index], answer)) {
        correctCount++;
      }
    });

    const percentage = Math.round((correctCount / this.currentQuiz.questions.length) * 100);
    const answeredPercentage = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

    // Save result to backend
    this.saveResultToBackend(percentage, this.userAnswers);

    // Update header to show completion status
    this.questionCounter.textContent = `Hoàn thành: ${correctCount}/${this.currentQuiz.questions.length}`;
    this.progressFill.style.width = '100%';

    this.questionContainer.innerHTML = `
      <div style="text-align: center; padding: 2rem;">
        <h2 style="color: #1e3a8a; margin-bottom: 1rem;">🎉 Kết quả bài làm</h2>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 2rem 0;">
          <div style="background: #f0f9ff; border-radius: 12px; padding: 1.5rem;">
            <div style="font-size: 2rem; font-weight: bold; color: #3b82f6; margin-bottom: 0.5rem;">
              ${correctCount}/${this.currentQuiz.questions.length}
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
          <button onclick="window.handleReviewClick()" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; border: none; padding: 12px 24px; border-radius: 12px; cursor: pointer; font-weight: 600; transition: all 0.3s ease; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.3);">
            👁️ Xem lại
          </button>
          <button onclick="window.handleRestartClick()" style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; border: none; padding: 12px 24px; border-radius: 12px; cursor: pointer; font-weight: 600; transition: all 0.3s ease; box-shadow: 0 4px 14px rgba(59, 130, 246, 0.3);">
            🔄 Làm lại
          </button>
        </div>
      </div>
    `;
    
    // Show/hide buttons
    this.submitAnswer.style.display = 'none';
    this.nextQuestion.style.display = 'none';
    this.prevQuestion.style.display = 'none';
    this.restartQuiz.style.display = 'none';
    this.tableOfContentsBtn.style.display = 'none';
  }

  showReview() {
    
    if (!this.currentQuiz || !this.currentQuiz.questions) {
      console.error('No quiz data available');
      this.showAlert('Lỗi', 'Không có dữ liệu bài làm để xem lại.', 'error');
      return;
    }
    
    let reviewHTML = '';
    let incorrectCount = 0;
    
    this.currentQuiz.questions.forEach((question, index) => {
      const userAnswer = this.userAnswers[index];
      const isAnswered = userAnswer && userAnswer.length > 0;
      const isCorrect = isAnswered && this.checkAnswer(question, userAnswer);
      
      // Count incorrect questions for badge
      if (!isCorrect) {
        incorrectCount++;
      }
      
      // Skip correct questions if filter is active
      if (this.reviewFilterActive && isCorrect) {
        return;
      }
      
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
          
          ${question.passage && Array.isArray(question.passage) ? `
            <div style="margin-bottom: 1rem;">
              <div style="color: #374151; font-weight: 600; margin-bottom: 0.5rem;">Đoạn văn:</div>
              <div style="background: #f0f9ff; border: 2px solid #bae6fd; border-radius: 8px; padding: 1rem; color: #1e40af; line-height: 1.6;">
                ${question.passage.map(p => `<div style="margin-bottom: 0.5rem;">${p}</div>`).join('')}
              </div>
            </div>
          ` : ''}
          
          <div style="margin-bottom: 1rem;">
            <div style="color: #374151; font-weight: 600; margin-bottom: 0.5rem;">Câu hỏi:</div>
            <div style="color: #1f2937; line-height: 1.6;">${question.question || question.title || 'Câu hỏi'}</div>
          </div>
          
          ${question.type !== 'image_click' ? `
            <div style="margin-bottom: 1rem;">
              <div style="color: #374151; font-weight: 600; margin-bottom: 0.5rem;">Câu trả lời của bạn:</div>
              <div style="background: ${isAnswered ? '#f8fafc' : '#fef3c7'}; border: 2px solid ${isAnswered ? '#e2e8f0' : '#fcd34d'}; border-radius: 8px; padding: 0.75rem; color: ${isAnswered ? '#64748b' : '#92400e'};">
                ${isAnswered ? this.formatUserAnswer(question, userAnswer) : 'Bạn chưa trả lời câu hỏi này (0 điểm)'}
              </div>
            </div>
            
            ${!isCorrect ? `
              <div style="margin-bottom: 1rem;">
                <div style="color: #374151; font-weight: 600; margin-bottom: 0.5rem;">Đáp án đúng:</div>
                <div style="background: #dcfce7; border: 2px solid #10b981; border-radius: 8px; padding: 0.75rem; color: #166534;">
                  ${this.formatCorrectAnswer(question)}
                </div>
              </div>
            ` : ''}
          ` : ''}
          
          ${question.type !== 'image_click' && question.answers && Array.isArray(question.answers) ? `
            <div style="margin-bottom: 1rem;">
              <div style="color: #374151; font-weight: 600; margin-bottom: 0.5rem;">Chi tiết các lựa chọn:</div>
              <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                ${question.answers.map(option => {
                  const isCorrectAnswer = question.correctAnswers && question.correctAnswers.includes(option.id);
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

                  return `
                    <div style="border: 2px solid; border-radius: 8px; padding: 0.75rem; ${optionStyle}">
                      ${icon}${option.text}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}

          ${question.type === 'image_click' ? `
            <div style="margin-bottom: 1rem;">
              <div style="color: #374151; font-weight: 600; margin-bottom: 0.5rem;">Ảnh câu hỏi:</div>
              <div style="position: relative; display: inline-block; max-width: 100%;" id="reviewImageContainer_${index}">
                <img src="${question.image}" alt="Question image" id="reviewImage_${index}" style="max-width: 100%; height: auto; display: block; border-radius: 8px;">
                ${question.correctAnswers && question.correctAnswers.length > 0 ? `
                  <div id="reviewCorrectArea_${index}" style="position: absolute;
                         border: 3px solid #10b981;
                         background: rgba(16, 185, 129, 0.2);
                         pointer-events: none;">
                  </div>
                ` : ''}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    });
    
    // Show message if no questions match the filter
    if (this.reviewFilterActive && reviewHTML === '') {
      reviewHTML = `
        <div style="text-align: center; padding: 2rem; color: #64748b; font-style: italic;">
          Không có câu sai nào. Bạn đã trả lời đúng tất cả câu hỏi! 🎉
        </div>
      `;
    }
    
    reviewHTML += `
        </div>
      </div>
    `;
    
    // Update badge and populate modal content
    this.reviewIncorrectBadge.textContent = incorrectCount;
    this.reviewModalContent.innerHTML = reviewHTML;

    // Handle image_click scaling after HTML is rendered
    setTimeout(() => {
      this.currentQuiz.questions.forEach((question, index) => {
        if (question.type === 'image_click' && question.correctAnswers && question.correctAnswers.length > 0) {
          const img = document.getElementById(`reviewImage_${index}`);
          const correctArea = document.getElementById(`reviewCorrectArea_${index}`);

          if (img && correctArea) {
            // Wait for image to load completely
            const updateScale = () => {
              // Ensure image has dimensions
              if (img.naturalWidth === 0 || img.naturalHeight === 0) {
                // Try again after a short delay
                setTimeout(updateScale, 50);
                return;
              }

              const naturalWidth = img.naturalWidth;
              const displayedWidth = img.getBoundingClientRect().width;
              const scale = naturalWidth > 0 ? displayedWidth / naturalWidth : 1;

              const correctAreaCoords = question.correctAnswers[0];
              correctArea.style.left = `${correctAreaCoords.x * scale}px`;
              correctArea.style.top = `${correctAreaCoords.y * scale}px`;
              correctArea.style.width = `${correctAreaCoords.width * scale}px`;
              correctArea.style.height = `${correctAreaCoords.height * scale}px`;
            };

            img.onload = updateScale;

            // If image already loaded
            if (img.complete) {
              updateScale();
            }
          }
        }
      });
    }, 100);

    // Use new review interface instead of modal
    this.showReviewInterface();
  }

  showReviewInterface() {
    console.log('showReviewInterface called');

    // Hide quiz interface
    this.quizContainer.style.display = 'none';
    document.body.style.overflow = 'auto';

    // Show review container
    const reviewContainer = document.getElementById('reviewContainer');
    if (!reviewContainer) {
      console.error('Review container not found');
      this.showAlert('Lỗi', 'Không tìm thấy giao diện xem lại.', 'error');
      return;
    }

    console.log('Creating review interface HTML...');

    // Create review interface HTML directly
    reviewContainer.innerHTML = `
        <div class="quiz-container">
            <div class="quiz-header">
                <div class="quiz-info">
                    <h3 id="reviewQuizTitle">Xem lại bài làm</h3>
                </div>
                <div class="quiz-progress">
                    <span id="reviewQuestionCounter">Câu 1/10</span>
                    <div class="progress-bar">
                        <div class="progress-fill" id="reviewProgressFill"></div>
                    </div>
                </div>
                <div class="quiz-header-buttons">
                    <button class="quit-btn" id="reviewQuitBtn" title="Thoát">Thoát</button>
                </div>
            </div>

            <div class="quiz-content">
                <div class="quiz-toc-wrapper">
                    <button class="toc-btn toc-btn-card" id="reviewTableOfContentsBtn" title="Mục lục">📋 Mục lục</button>
                </div>
                <div class="quiz-main">
                    <div class="question-container" id="reviewQuestionContainer">
                        <!-- Question will be dynamically loaded here -->
                    </div>
                </div>

                <div class="quiz-actions">
                    <button class="prev-btn" id="reviewPrevQuestion">Lùi</button>
                    <button class="next-btn" id="reviewNextQuestion">Tiếp theo</button>
                    <button class="restart-btn" id="reviewRestartBtn">Làm lại</button>
                </div>
            </div>
        </div>

        <!-- Table of Contents Modal for Review -->
        <div class="modal-overlay" id="reviewTableOfContentsModal" style="display: none;">
            <div class="modal-container toc-modal">
                <div class="modal-header">
                    <h3>📋 Mục lục câu hỏi</h3>
                    <button class="close-btn" id="reviewCloseTableOfContents">&times;</button>
                </div>
                <div class="modal-content">
                    <div class="toc-stats-container">
                        <div class="toc-stat-card">
                            <div class="toc-stat-icon">📊</div>
                            <div class="toc-stat-info">
                                <span class="toc-stat-label">Tổng số câu</span>
                                <span class="toc-stat-value" id="reviewTocTotalQuestions">0</span>
                            </div>
                        </div>
                        <div class="toc-stat-card correct">
                            <div class="toc-stat-icon">✅</div>
                            <div class="toc-stat-info">
                                <span class="toc-stat-label">Đúng</span>
                                <span class="toc-stat-value" id="reviewTocCorrectCount">0</span>
                            </div>
                        </div>
                        <div class="toc-stat-card incorrect">
                            <div class="toc-stat-icon">❌</div>
                            <div class="toc-stat-info">
                                <span class="toc-stat-label">Sai</span>
                                <span class="toc-stat-value" id="reviewTocIncorrectCount">0</span>
                            </div>
                        </div>
                    </div>
                    <div class="toc-filter-section">
                        <label class="toc-filter-checkbox" for="reviewTocFilterIncorrect">
                            <input type="checkbox" id="reviewTocFilterIncorrect">
                            <span class="checkbox-custom"></span>
                            <span class="filter-content">
                                <span class="filter-icon">❌</span>
                                <span class="filter-text">
                                    <span class="text-unchecked">Chỉ hiện câu sai</span>
                                    <span class="text-checked">Hiện tất cả câu hỏi</span>
                                </span>
                                <span class="filter-badge" id="reviewTocIncorrectBadge">0</span>
                            </span>
                        </label>
                    </div>
                    <div class="toc-list" id="reviewTocQuestionList">
                        <!-- Question list will be dynamically added here -->
                    </div>
                </div>
            </div>
        </div>
    `;

    reviewContainer.style.display = 'flex';

    console.log('ReviewContainer displayed');

    // Initialize review state
    this.reviewCurrentQuestionIndex = 0;
    this.reviewFilterActive = false;

    // Calculate stats
    const totalQuestions = this.currentQuiz.questions.length;
    let correctCount = 0;
    let incorrectCount = 0;

    this.currentQuiz.questions.forEach((question, index) => {
      const userAnswer = this.userAnswers[index];
      const isAnswered = userAnswer && userAnswer.length > 0;
      if (isAnswered) {
        if (this.checkAnswer(question, userAnswer)) {
          correctCount++;
        } else {
          incorrectCount++;
        }
      }
    });

    console.log('Stats calculated:', { totalQuestions, correctCount, incorrectCount });

    // Update TOC stats
    const tocTotal = document.getElementById('reviewTocTotalQuestions');
    const tocCorrect = document.getElementById('reviewTocCorrectCount');
    const tocIncorrect = document.getElementById('reviewTocIncorrectCount');
    const tocBadge = document.getElementById('reviewTocIncorrectBadge');

    console.log('TOC elements:', { tocTotal, tocCorrect, tocIncorrect, tocBadge });

    if (tocTotal) tocTotal.textContent = totalQuestions;
    if (tocCorrect) tocCorrect.textContent = correctCount;
    if (tocIncorrect) tocIncorrect.textContent = incorrectCount;
    if (tocBadge) tocBadge.textContent = incorrectCount;

    console.log('Loading first review question...');
    // Load first review question
    this.loadReviewQuestion();

    // Add event listeners
    const quitBtn = document.getElementById('reviewQuitBtn');
    const restartBtn = document.getElementById('reviewRestartBtn');
    const nextBtn = document.getElementById('reviewNextQuestion');
    const prevBtn = document.getElementById('reviewPrevQuestion');
    const tocBtn = document.getElementById('reviewTableOfContentsBtn');
    const closeTocBtn = document.getElementById('reviewCloseTableOfContents');
    const filterCheckbox = document.getElementById('reviewTocFilterIncorrect');

    console.log('Adding event listeners...');
    if (quitBtn) quitBtn.onclick = () => this.hideReviewInterface();
    if (restartBtn) restartBtn.onclick = () => {
      this.hideReviewInterface();
      this.restartCurrentQuiz();
    };
    if (nextBtn) nextBtn.onclick = () => this.loadNextReviewQuestion();
    if (prevBtn) prevBtn.onclick = () => this.loadPreviousReviewQuestion();
    if (tocBtn) tocBtn.onclick = () => this.showReviewTableOfContents();
    if (closeTocBtn) closeTocBtn.onclick = () => this.hideReviewTableOfContents();
    if (filterCheckbox) filterCheckbox.onclick = () => {
      this.reviewFilterActive = document.getElementById('reviewTocFilterIncorrect').checked;
      this.showReviewTableOfContents();
    };

    console.log('Review interface initialized successfully');
  }

  hideReviewInterface() {
    const reviewContainer = document.getElementById('reviewContainer');
    if (reviewContainer) {
      reviewContainer.style.display = 'none';
    }
    this.quizContainer.style.display = 'flex';
  }

  loadReviewQuestion() {
    const question = this.currentQuiz.questions[this.reviewCurrentQuestionIndex];
    if (!question) return;

    const userAnswer = this.userAnswers[this.reviewCurrentQuestionIndex];
    const isAnswered = userAnswer && userAnswer.length > 0;
    const isCorrect = isAnswered && this.checkAnswer(question, userAnswer);

    // Update progress
    const current = this.reviewCurrentQuestionIndex + 1;
    const total = this.currentQuiz.questions.length;
    document.getElementById('reviewQuestionCounter').textContent = `Câu ${current}/${total}`;
    document.getElementById('reviewProgressFill').style.width = `${(current / total) * 100}%`;

    // Render question with review mode
    const questionHTML = this.generateReviewQuestionHTML(question, userAnswer, isAnswered, isCorrect);
    document.getElementById('reviewQuestionContainer').innerHTML = questionHTML;

    // Update button visibility
    document.getElementById('reviewPrevQuestion').style.display = this.reviewCurrentQuestionIndex > 0 ? 'inline-block' : 'none';
    document.getElementById('reviewNextQuestion').style.display = this.reviewCurrentQuestionIndex < total - 1 ? 'inline-block' : 'none';
  }

  loadNextReviewQuestion() {
    if (this.reviewCurrentQuestionIndex < this.currentQuiz.questions.length - 1) {
      this.reviewCurrentQuestionIndex++;
      this.loadReviewQuestion();
    }
  }

  loadPreviousReviewQuestion() {
    if (this.reviewCurrentQuestionIndex > 0) {
      this.reviewCurrentQuestionIndex--;
      this.loadReviewQuestion();
    }
  }

  generateReviewQuestionHTML(question, userAnswer, isAnswered, isCorrect) {
    // Use the same question HTML generation as during quiz, but add review-specific classes
    let html = '';

    // Add question number and text
    const questionNumber = this.reviewCurrentQuestionIndex + 1;
    html += `<div class="question-header">
      <span class="question-number">${questionNumber}.</span>
      <span class="question-text">${question.question || question.title || 'Câu hỏi'}</span>
    </div>`;

    // Add passage if exists
    if (question.passage && Array.isArray(question.passage)) {
      html += `<div class="passage-container">`;
      question.passage.forEach(p => {
        html += `<div class="passage-text">${p}</div>`;
      });
      html += `</div>`;
    }

    // Generate options based on question type
    switch (question.type) {
      case 'single_choice':
      case 'true_false':
      case 'multiple_choice':
        html += this.generateReviewOptionsHTML(question, userAnswer, isAnswered, isCorrect);
        break;
      case 'ordering':
        html += this.generateReviewOrderingHTML(question, userAnswer, isAnswered, isCorrect);
        break;
      case 'matching':
        html += this.generateReviewMatchingHTML(question, userAnswer, isAnswered, isCorrect);
        break;
      case 'table':
        html += this.generateReviewTableHTML(question, userAnswer, isAnswered, isCorrect);
        break;
      case 'statement_judgement':
        html += this.generateReviewStatementJudgementHTML(question, userAnswer, isAnswered, isCorrect);
        break;
      case 'image_click':
        html += this.generateReviewImageClickHTML(question, userAnswer, isAnswered, isCorrect);
        break;
      default:
        html += '<div class="error">Loại câu hỏi không được hỗ trợ trong chế độ xem lại</div>';
    }

    // Add answer summary
    html += `
      <div class="review-answer-summary">
        <div class="review-summary-item ${isCorrect ? 'correct' : 'incorrect'}">
          <span class="review-summary-label">Kết quả:</span>
          <span class="review-summary-value">${!isAnswered ? 'Chưa làm' : (isCorrect ? 'Đúng ✅' : 'Sai ❌')}</span>
        </div>
        ${!isCorrect && isAnswered ? `
          <div class="review-summary-item correct">
            <span class="review-summary-label">Đáp án đúng:</span>
            <span class="review-summary-value">${this.formatCorrectAnswer(question)}</span>
          </div>
        ` : ''}
      </div>
    `;

    return html;
  }

  generateReviewOptionsHTML(question, userAnswer, isAnswered, isCorrect) {
    const answers = question.answers || [];
    let html = '<div class="options-container';

    // Add single-choice class for layout
    if (question.type === 'single_choice') {
      html += ' single-choice';
    }

    html += '">';

    // Add left container for options
    html += '<div class="options-left">';

    answers.forEach(answer => {
      const isSelected = isAnswered && userAnswer.includes(answer.id);
      const isCorrectAnswer = question.correctAnswers && question.correctAnswers.includes(answer.id);

      let className = 'option-item';
      if (isSelected && isCorrectAnswer) {
        className += ' correct-selected';
      } else if (isSelected && !isCorrectAnswer) {
        className += ' incorrect-selected';
      } else if (!isSelected && isCorrectAnswer) {
        className += ' correct-answer';
      }

      // For true/false questions, remove the parentheses
      const labelText = question.type === 'true_false' ? '' : `${answer.id}.`;

      html += `
        <div class="${className}">
          <span class="option-label">${labelText}</span>
          <span class="option-text">${answer.text || answer}</span>
          ${isSelected ? '<span class="option-badge selected">✓ Bạn chọn</span>' : ''}
          ${isCorrectAnswer ? '<span class="option-badge correct">✓ Đúng</span>' : ''}
        </div>
      `;
    });

    html += '</div>';

    // Add image on the right for single_choice questions
    if (question.type === 'single_choice' && question.image) {
      html += `
        <div class="options-right">
          <img src="${question.image}" alt="Question image" class="question-image-zoomable" onclick="window.zoomImage(this.src)">
        </div>
      `;
    }

    html += '</div>';

    html += '</div>';
    return html;
  }

  generateReviewOrderingHTML(question, userAnswer, isAnswered, isCorrect) {
    const answers = question.answers || [];
    let html = '<div class="ordering-container">';

    if (isAnswered) {
      // Show user's answer with correct/incorrect indicators
      html += '<div class="ordering-section">';
      html += '<h4>Đáp án của bạn:</h4>';
      userAnswer.forEach((itemId, index) => {
        const item = answers.find(a => a.id === itemId);
        if (item) {
          const isCorrectPosition = question.correctAnswers[index] === itemId;
          html += `
            <div class="ordering-item ${isCorrectPosition ? 'correct' : 'incorrect'}">
              <span class="ordering-number">${index + 1}.</span>
              <span class="ordering-text">${item.text || item}</span>
              ${isCorrectPosition ? '<span class="ordering-badge correct">✓</span>' : '<span class="ordering-badge incorrect">✗</span>'}
            </div>
          `;
        }
      });
      html += '</div>';
    }

    // Always show correct answer
    html += '<div class="ordering-section correct-answer-section">';
    html += '<h4>Đáp án đúng:</h4>';
    question.correctAnswers.forEach((itemId, index) => {
      const item = answers.find(a => a.id === itemId);
      if (item) {
        html += `
          <div class="ordering-item correct">
            <span class="ordering-number">${index + 1}.</span>
            <span class="ordering-text">${item.text || item}</span>
            <span class="ordering-badge correct">✓</span>
          </div>
        `;
      }
    });
    html += '</div>';

    html += '</div>';
    return html;
  }

  generateReviewMatchingHTML(question, userAnswer, isAnswered, isCorrect) {
    let html = '<div class="matching-container">';

    // Parse userAnswer from string array to object array if needed
    let parsedUserAnswer = [];
    if (isAnswered && userAnswer && Array.isArray(userAnswer)) {
      if (typeof userAnswer[0] === 'string') {
        // Parse from string format "L1-R1" to object format {left: "L1", right: "R1"}
        parsedUserAnswer = userAnswer.map(answer => {
          const [left, right] = answer.split('-');
          return { left, right };
        });
      } else {
        // Already in object format
        parsedUserAnswer = userAnswer;
      }
    }

    // Show all left items with both user's answer and correct answer
    if (question.leftItems && Array.isArray(question.leftItems)) {
      question.leftItems.forEach(leftItem => {
        const userMatch = parsedUserAnswer.find(m => m.left === leftItem.id);
        const correctMatch = question.correctAnswers.find(ca => ca.left === leftItem.id);
        const userRightId = userMatch ? userMatch.right : null;
        const correctRightId = correctMatch ? correctMatch.right : null;
        const userRightItem = userRightId ? question.rightItems.find(item => item.id === userRightId) : null;
        const correctRightItem = correctRightId ? question.rightItems.find(item => item.id === correctRightId) : null;
        const isCorrectMatch = userMatch && correctMatch && userMatch.right === correctMatch.right;

        html += `
          <div class="matching-row">
            <div class="matching-left-item">
              <span class="item-label">${leftItem.id}.</span>
              ${leftItem.text ? `<span class="item-text">${leftItem.text}</span>` : ''}
              ${leftItem.image ? `<img src="${leftItem.image}" alt="" style="max-width: 80px; max-height: 60px; object-fit: contain; display: block; margin-top: 0.25rem;" />` : ''}
            </div>
            <div class="matching-answers">
              <div class="matching-answer-section user-answer">
                <div class="answer-label">Bạn chọn:</div>
                ${userRightItem ? `
                  <div class="answer-content ${isCorrectMatch ? 'correct' : 'incorrect'}">
                    <span class="item-label">${userRightItem.id}.</span>
                    ${userRightItem.text ? `<span class="item-text">${userRightItem.text}</span>` : ''}
                    ${userRightItem.image ? `<img src="${userRightItem.image}" alt="" style="max-width: 60px; max-height: 40px; object-fit: contain; display: inline-block; vertical-align: middle; margin-left: 0.5rem;" />` : ''}
                    ${isCorrectMatch ? '<span class="match-badge correct">✓</span>' : '<span class="match-badge incorrect">✗</span>'}
                  </div>
                ` : '<div class="answer-content missing">Chưa chọn</div>'}
              </div>
              <div class="matching-answer-section correct-answer">
                <div class="answer-label">Đáp án đúng:</div>
                ${correctRightItem ? `
                  <div class="answer-content">
                    <span class="item-label">${correctRightItem.id}.</span>
                    ${correctRightItem.text ? `<span class="item-text">${correctRightItem.text}</span>` : ''}
                    ${correctRightItem.image ? `<img src="${correctRightItem.image}" alt="" style="max-width: 60px; max-height: 40px; object-fit: contain; display: inline-block; vertical-align: middle; margin-left: 0.5rem;" />` : ''}
                  </div>
                ` : '<div class="answer-content missing">N/A</div>'}
              </div>
            </div>
          </div>
        `;
      });
    }

    html += '</div>';
    return html;
  }

  generateReviewTableHTML(question, userAnswer, isAnswered, isCorrect) {
    let html = '<div class="table-container">';

    // Create table with user selections and correct answers highlighted
    html += '<table class="matching-table review-table">';
    html += '<thead>';
    html += '<tr>';
    html += '<th>Câu hỏi</th>';
    if (question["column options"]) {
      question["column options"].forEach(col => {
        html += `<th>${col.text}</th>`;
      });
    }
    html += '</tr>';
    html += '</thead>';
    html += '<tbody>';

    const rows = question["row answers"] || question.answers || [];
    rows.forEach(row => {
      const userSelection = isAnswered && userAnswer ? userAnswer.find(s => s.row === row.id) : null;
      const correctSelection = question.correctAnswers.find(c => c.row === row.id);
      const isRowCorrect = userSelection && correctSelection && userSelection.column === correctSelection.column;

      html += `<tr class="${isRowCorrect ? 'correct-row' : (userSelection ? 'incorrect-row' : '')}">`;
      html += `<td>${row.text}</td>`;

      if (question["column options"]) {
        question["column options"].forEach(col => {
          const isUserSelected = userSelection && userSelection.column === col.id;
          const isCorrect = correctSelection && correctSelection.column === col.id;
          const cellClass = isUserSelected ? (isCorrect ? 'correct-cell' : 'incorrect-cell') : (isCorrect ? 'correct-answer-cell' : '');

          html += `<td class="${cellClass}">`;
          html += `<input type="radio" disabled ${isUserSelected ? 'checked' : ''}>`;
          if (isCorrect) {
            html += `<span class="correct-indicator">✓</span>`;
          }
          if (isUserSelected && !isCorrect) {
            html += `<span class="incorrect-indicator">✗</span>`;
          }
          html += `</td>`;
        });
      }

      html += '</tr>';
    });

    html += '</tbody>';
    html += '</table>';
    html += '</div>';
    return html;
  }

  generateReviewStatementJudgementHTML(question, userAnswer, isAnswered, isCorrect) {
    const statements = question.answers || question["row answers"] || [];
    let html = '<div class="statement-container">';

    statements.forEach(statement => {
      const userSelection = isAnswered ? userAnswer.find(a => a.statement === statement.id) : null;
      const isSelected = userSelection !== null;
      const userValue = isSelected ? userSelection.answer : null;
      const correctValue = statement.correctAnswers;

      let className = 'statement-item';
      if (isSelected && userValue === correctValue) {
        className += ' correct';
      } else if (isSelected && userValue !== correctValue) {
        className += ' incorrect';
      }

      html += `
        <div class="${className}">
          <div class="statement-text">${statement.text}</div>
          <div class="statement-options">
            <span class="statement-option ${userValue === true ? 'selected' : ''} ${correctValue === true ? 'correct' : ''}">
              Đúng ${userValue === true ? '(Bạn chọn)' : ''} ${correctValue === true ? '(Đúng)' : ''}
            </span>
            <span class="statement-option ${userValue === false ? 'selected' : ''} ${correctValue === false ? 'correct' : ''}">
              Sai ${userValue === false ? '(Bạn chọn)' : ''} ${correctValue === false ? '(Đúng)' : ''}
            </span>
          </div>
        </div>
      `;
    });

    html += '</div>';
    return html;
  }

  generateReviewImageClickHTML(question, userAnswer, isAnswered, isCorrect) {
    let html = '<div class="image-click-container">';

    if (question.image) {
      const imageId = `reviewQuestionImage_${Date.now()}`;
      const correctAnswersStr = JSON.stringify(question.correctAnswers || []);
      const userAnswerStr = JSON.stringify(userAnswer || []);
      const isAnsweredStr = isAnswered ? 'true' : 'false';

      html += `<div class="image-wrapper">`;
      html += `<img src="${question.image}" alt="Question image" id="${imageId}" data-correct-answers='${correctAnswersStr}' data-user-answer='${userAnswerStr}' data-is-answered='${isAnsweredStr}' onload="window.quizManager.scaleReviewImageClickAreas('${imageId}')">`;

      // Placeholder divs that will be positioned after image loads
      html += `<div id="reviewMarker_${imageId}" class="review-marker" style="display: none;">
          <span class="marker-label">Bạn chọn</span>
        </div>`;
      html += `<div id="reviewCorrectArea_${imageId}" class="review-correct-area" style="display: none;">
          <span class="correct-area-label">Đáp án đúng</span>
        </div>`;

      html += `</div>`;
    }

    html += '</div>';
    return html;
  }

  scaleReviewImageClickAreas(imageId) {
    const img = document.getElementById(imageId);
    const marker = document.getElementById(`reviewMarker_${imageId}`);
    const correctArea = document.getElementById(`reviewCorrectArea_${imageId}`);

    if (!img) return;

    let correctAnswers = [];
    let userAnswer = [];
    let isAnswered = false;

    try {
      correctAnswers = JSON.parse(img.dataset.correctAnswers || '[]');
    } catch (e) {
      console.error('Error parsing correctAnswers:', e);
      correctAnswers = [];
    }

    try {
      userAnswer = JSON.parse(img.dataset.userAnswer || '[]');
    } catch (e) {
      console.error('Error parsing userAnswer:', e);
      userAnswer = [];
    }

    isAnswered = img.dataset.isAnswered === 'true';

    const updateScale = () => {
      if (img.naturalWidth === 0 || img.naturalHeight === 0) {
        setTimeout(updateScale, 50);
        return;
      }

      const naturalWidth = img.naturalWidth;
      const naturalHeight = img.naturalHeight;
      const displayedWidth = img.clientWidth;
      const displayedHeight = img.clientHeight;

      // Calculate scale based on width
      const scale = naturalWidth > 0 ? displayedWidth / naturalWidth : 1;

      console.log('Image scaling:', {
        naturalWidth,
        naturalHeight,
        displayedWidth,
        displayedHeight,
        scale
      });

      // Scale and position user's marker
      if (isAnswered && userAnswer && userAnswer[0] && marker) {
        const markerData = userAnswer[0];
        marker.style.left = `${markerData.x * scale}px`;
        marker.style.top = `${markerData.y * scale}px`;
        marker.style.display = 'block';
        console.log('Marker position:', {
          original: markerData,
          scaled: { x: markerData.x * scale, y: markerData.y * scale }
        });
      }

      // Scale and position correct area
      if (correctAnswers && correctAnswers[0] && correctArea) {
        const areaData = correctAnswers[0];
        correctArea.style.left = `${areaData.x * scale}px`;
        correctArea.style.top = `${areaData.y * scale}px`;
        correctArea.style.width = `${areaData.width * scale}px`;
        correctArea.style.height = `${areaData.height * scale}px`;
        correctArea.style.display = 'block';
        console.log('Correct area:', {
          original: areaData,
          scaled: {
            x: areaData.x * scale,
            y: areaData.y * scale,
            width: areaData.width * scale,
            height: areaData.height * scale
          }
        });
      }
    };

    img.onload = updateScale;
    if (img.complete) {
      updateScale();
    }
  }

  showReviewTableOfContents() {
    const modal = document.getElementById('reviewTableOfContentsModal');
    const list = document.getElementById('reviewTocQuestionList');
    if (!modal || !list) return;

    list.innerHTML = '';

    this.currentQuiz.questions.forEach((question, index) => {
      const userAnswer = this.userAnswers[index];
      const isAnswered = userAnswer && userAnswer.length > 0;
      const isCorrect = isAnswered && this.checkAnswer(question, userAnswer);

      // Skip correct questions if filter is active
      if (this.reviewFilterActive && isCorrect) {
        return;
      }

      const item = document.createElement('div');
      item.className = `toc-item ${isCorrect ? 'correct' : 'incorrect'}`;
      item.innerHTML = `
        <span class="toc-number">${index + 1}.</span>
        <span class="toc-status">${!isAnswered ? '⏸️' : (isCorrect ? '✅' : '❌')}</span>
      `;
      item.onclick = () => {
        this.reviewCurrentQuestionIndex = index;
        this.loadReviewQuestion();
        this.hideReviewTableOfContents();
      };
      list.appendChild(item);
    });

    modal.style.display = 'flex';
  }

  hideReviewTableOfContents() {
    const modal = document.getElementById('reviewTableOfContentsModal');
    if (modal) {
      modal.style.display = 'none';
    }
  }

  restartCurrentQuiz() {
    this.isShowingResults = false;
    // Reload quiz data to get original unshuffled questions
    this.loadQuizData(this.selectedLevel).then(() => {
      if (this.quizData && this.quizData.quizzes) {
        const quizId = this.currentQuiz.quizId;
        const quiz = this.quizData.quizzes.find(q => q.quizId === quizId);
        if (quiz) {
          this.selectQuiz(quiz);
        }
      }
    });
  }

  updateProgress() {
    const current = this.currentQuestionIndex + 1;
    const total = this.currentQuiz.questions.length;
    
    this.questionCounter.textContent = `Câu ${current}/${total}`;
    this.progressFill.style.width = `${(current / total) * 100}%`;
  }

  disableQuestionOptions(question) {
    // Disable options based on question type
    switch (question.type) {
      case 'single_choice':
      case 'multiple_choice':
      case 'true_false':
        const optionItems = document.querySelectorAll('.option-item');
        optionItems.forEach(item => {
          item.style.pointerEvents = 'none';
          item.style.cursor = 'not-allowed';
          item.style.opacity = '0.7';
        });
        break;
        
      case 'ordering':
        const orderItems = document.querySelectorAll('.order-item');
        orderItems.forEach(item => {
          item.draggable = false;
          item.style.pointerEvents = 'none';
          item.style.cursor = 'not-allowed';
          item.style.opacity = '0.7';
        });
        break;
        
      case 'matching':
        const matchItems = document.querySelectorAll('.match-item');
        matchItems.forEach(item => {
          item.draggable = false;
          item.style.pointerEvents = 'none';
          item.style.cursor = 'not-allowed';
          item.style.opacity = '0.7';
        });
        break;
        
      case 'statement_judgement':
        const statementOptions = document.querySelectorAll('.statement-option');
        statementOptions.forEach(option => {
          option.style.pointerEvents = 'none';
          option.style.cursor = 'not-allowed';
          option.style.opacity = '0.7';
        });
        break;
        
      case 'passage_judgement':
        const answerRadios = document.querySelectorAll('.answer-radio');
        answerRadios.forEach(radio => {
          radio.disabled = true;
        });
        const radioLabels = document.querySelectorAll('.radio-label');
        radioLabels.forEach(label => {
          label.style.pointerEvents = 'none';
          label.style.cursor = 'not-allowed';
          label.style.opacity = '0.7';
        });
        break;
    }
  }

  endQuiz() {
    // Count unanswered questions by checking userAnswers array
    // We check up to the current quiz's total questions
    let unansweredCount = 0;
    for (let i = 0; i < this.currentQuiz.questions.length; i++) {
      const answer = this.userAnswers[i];
      if (!answer || answer.length === 0) {
        unansweredCount++;
      }
    }
    
    if (unansweredCount > 0) {
      // Show confirmation dialog if there are unanswered questions
      this.showConfirmDialog(
        'Xác nhận nộp bài',
        `Bạn còn ${unansweredCount} câu chưa làm. Bạn có chắc chắn muốn nộp bài không?`,
        () => {
          // User confirmed - proceed to show results
          this.showQuizResults();
        },
        () => {
          // User cancelled - do nothing
        }
      );
    } else {
      // No unanswered questions - proceed directly to show results
      this.showQuizResults();
    }
  }

  showConfirmDialog(title, message, onConfirm, onCancel) {
    // Create modal overlay
    const modalOverlay = document.createElement('div');
    modalOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 10000;
    `;
    
    // Create modal content
    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
      background: white;
      border-radius: 12px;
      padding: 2rem;
      max-width: 400px;
      width: 90%;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
    `;
    
    modalContent.innerHTML = `
      <h3 style="margin: 0 0 1rem 0; color: #1e3a8a; font-size: 1.2rem;">${title}</h3>
      <p style="margin: 0 0 1.5rem 0; color: #374151; line-height: 1.5;">${message}</p>
      <div style="display: flex; gap: 1rem; justify-content: flex-end;">
        <button id="cancelBtn" style="
          background: #e5e7eb;
          color: #374151;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
        ">Hủy</button>
        <button id="confirmBtn" style="
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
        ">Nộp bài</button>
      </div>
    `;
    
    // Add hover effects
    const confirmBtn = modalContent.querySelector('#confirmBtn');
    const cancelBtn = modalContent.querySelector('#cancelBtn');
    
    confirmBtn.addEventListener('mouseenter', () => {
      confirmBtn.style.transform = 'translateY(-2px)';
      confirmBtn.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
    });
    
    confirmBtn.addEventListener('mouseleave', () => {
      confirmBtn.style.transform = 'translateY(0)';
      confirmBtn.style.boxShadow = 'none';
    });
    
    cancelBtn.addEventListener('mouseenter', () => {
      cancelBtn.style.background = '#d1d5db';
    });
    
    cancelBtn.addEventListener('mouseleave', () => {
      cancelBtn.style.background = '#e5e7eb';
    });
    
    // Add event listeners
    confirmBtn.addEventListener('click', () => {
      document.body.removeChild(modalOverlay);
      onConfirm();
    });
    
    cancelBtn.addEventListener('click', () => {
      document.body.removeChild(modalOverlay);
      onCancel();
    });
    
    // Add modal to page
    modalOverlay.appendChild(modalContent);
    document.body.appendChild(modalOverlay);
    
    // Close on overlay click
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        document.body.removeChild(modalOverlay);
        onCancel();
      }
    });
  }

  resetButtons() {
    // Check if this is the last question and it's showing "Kết thúc"
    const isLastQuestion = this.currentQuestionIndex === this.currentQuiz.questions.length - 1;
    const isShowingKetThuc = this.submitAnswer.textContent === 'Kết thúc';
    
    // Don't override if showing Kết thúc button for last question
    if (isLastQuestion && isShowingKetThuc) {
      return;
    }
    
    // Only show submit button if it doesn't have the hidden class
    if (!this.submitAnswer.classList.contains('submit-button-hidden')) {
      this.submitAnswer.style.display = 'inline-block';
    }
    // Don't set display: none - let CSS class handle it with !important
    this.nextQuestion.style.display = 'none';
    this.prevQuestion.style.display = 'none';
    this.restartQuiz.style.display = 'none';

    // Set button text based on quiz mode and question index
    if (this.quizMode === 'testing' || this.quizMode === 'practice') {
      // In testing/practice mode, show "Tiếp theo" for all questions except the last one
      if (this.currentQuestionIndex < this.currentQuiz.questions.length - 1) {
        this.submitAnswer.textContent = 'Tiếp theo';
        
        // Show previous button if not on first question
        if (this.currentQuestionIndex > 0) {
          this.prevQuestion.style.display = 'inline-block';
        }
      } else {
        // Last question: show "Nộp bài", hide navigation
        this.submitAnswer.textContent = 'Nộp bài';
        this.prevQuestion.style.display = 'none';
        this.nextQuestion.style.display = 'none';
      }
    } else {
      // In training mode, always show "Nộp bài" initially
      this.submitAnswer.textContent = 'Nộp bài';
      
      // Hide navigation for last question in training mode too
      if (this.currentQuestionIndex === this.currentQuiz.questions.length - 1) {
        this.prevQuestion.style.display = 'none';
        this.nextQuestion.style.display = 'none';
      }
    }
  }

  resetQuizState() {
    this.currentQuiz = null;
    this.currentQuestionIndex = 0;
    this.userAnswers = [];
    this.quizMode = '';
    this.selectedLevel = '';
    this.currentMatches = [];
    this.quizStartTime = null;
  }

  celebrateCompletion() {
    // Create confetti effect
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
    const confettiCount = 50;
    
    for (let i = 0; i < confettiCount; i++) {
      setTimeout(() => {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
          position: fixed;
          width: 10px;
          height: 10px;
          background: ${colors[Math.floor(Math.random() * colors.length)]};
          left: ${Math.random() * 100}%;
          top: -10px;
          opacity: 0.8;
          border-radius: 50%;
          pointer-events: none;
          z-index: 9999;
          animation: confettiFall ${2 + Math.random() * 2}s ease-out forwards;
        `;
        
        // Add animation keyframes if not already added
        if (!document.querySelector('#confetti-styles')) {
          const style = document.createElement('style');
          style.id = 'confetti-styles';
          style.textContent = `
            @keyframes confettiFall {
              0% {
                transform: translateY(0) rotate(0deg);
                opacity: 0.8;
              }
              100% {
                transform: translateY(100vh) rotate(720deg);
                opacity: 0;
              }
            }
          `;
          document.head.appendChild(style);
        }
        
        document.body.appendChild(confetti);
        
        // Remove confetti after animation
        setTimeout(() => {
          confetti.remove();
        }, 4000);
      }, i * 50);
    }
    
    // Play a subtle success sound (if available)
    this.playSuccessSound();
  }

  playSuccessSound() {
    try {
      // Create a simple success sound using Web Audio API
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
      oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
      oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2); // G5
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      // Silently fail if audio is not supported
      console.log('Audio not available for celebration sound');
    }
  }

  showReviewModal() {
    this.reviewModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  hideReviewModal() {
    this.reviewModal.style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  formatUserAnswer(question, userAnswer) {
    if (!userAnswer) return 'Không trả lời';
    
    switch (question.type) {
      case 'single_choice':
      case 'true_false':
        // For single choice, userAnswer should be an array with one element
        if (Array.isArray(userAnswer) && userAnswer.length > 0) {
          const option = question.answers.find(opt => opt.id === userAnswer[0]);
          return option ? option.text : userAnswer[0];
        }
        return userAnswer.toString();
        
      case 'multiple_choice':
        // For multiple choice, userAnswer should be an array
        if (Array.isArray(userAnswer)) {
          return userAnswer.map(answerId => {
            const option = question.answers.find(opt => opt.id === answerId);
            return option ? option.text : answerId;
          }).join(', ');
        }
        return userAnswer.toString();
        
      case 'ordering':
        // For ordering, userAnswer should be an array of item IDs in order
        if (Array.isArray(userAnswer)) {
          return userAnswer.map(itemId => {
            const item = question.answers.find(it => it.id === itemId);
            return item ? item.text : itemId;
          }).join(' → ');
        }
        return userAnswer.toString();
        
      case 'matching':
        // For matching, userAnswer can be array of strings like "left-right" or array of objects
        if (Array.isArray(userAnswer)) {
          return userAnswer.map(answer => {
            let left, right;
            if (typeof answer === 'string') {
              [left, right] = answer.split('-');
            } else if (typeof answer === 'object' && answer.left && answer.right) {
              left = answer.left;
              right = answer.right;
            } else {
              return answer.toString();
            }
            
            const leftItem = question.leftItems.find(item => item.id === left);
            const rightItem = question.rightItems.find(item => item.id === right);
            return `${leftItem ? leftItem.text : left} ↔ ${rightItem ? rightItem.text : right}`;
          }).join(', ');
        }
        return userAnswer.toString();
        
      case 'statement_judgement':
        // For statement judgement, userAnswer should be array of objects with statement and answer
        if (Array.isArray(userAnswer)) {
          // Handle both 'answers' and 'row answers' field names
          const statements = question.answers || question["row answers"];
          return userAnswer.map(answer => {
            if (typeof answer === 'object' && answer.statement) {
              const statement = statements ? statements.find(st => st.id === answer.statement) : null;
              const statementText = statement ? statement.text.substring(0, 50) + '...' : answer.statement;
              const value = answer.answer !== undefined ? (answer.answer ? 'Đúng' : 'Sai') : 'N/A';
              return `${statementText}: ${value}`;
            }
            return answer.toString();
          }).join(', ');
        }
        return userAnswer.toString();
        
      case 'passage_judgement':
        // For passage judgement, userAnswer should be array of objects with questionId and answer
        if (Array.isArray(userAnswer)) {
          return userAnswer.map(answer => {
            const questionId = answer.questionId || answer.question;
            if (questionId) {
              const q = question.questions.find(q => q.id === questionId);
              const questionText = q ? q.statement.substring(0, 50) + '...' : `Câu ${questionId}`;
              const answerValue = answer.answer || answer.value;
              const valueText = answerValue !== undefined ? (answerValue === 'true' ? 'Đúng' : 'Sai') : 'N/A';
              return `${questionText}: ${valueText}`;
            }
            return JSON.stringify(answer);
          }).join(', ');
        }
        return 'Không trả lời';
        
      default:
        return JSON.stringify(userAnswer);
    }
  }

  formatCorrectAnswer(question) {
    switch (question.type) {
      case 'single_choice':
      case 'multiple_choice':
      case 'true_false':
        if (question.correctAnswers) {
          // Handle both string (for single_choice/true_false) and array (for multiple_choice)
          const correctIds = Array.isArray(question.correctAnswers) 
            ? question.correctAnswers 
            : [question.correctAnswers];
          // Handle both 'answers' and 'row answers' field names
          const answers = question.answers || question["row answers"];
          if (answers && Array.isArray(answers)) {
            return correctIds.map(answerId => {
              const option = answers.find(opt => opt.id === answerId);
              return option ? option.text : answerId;
            }).join(', ');
          }
        }
        return 'N/A';
        
      case 'ordering':
        if (question.correctAnswers && Array.isArray(question.correctAnswers)) {
          return question.correctAnswers.map(itemId => {
            const item = question.answers.find(it => it.id === itemId);
            return item ? item.text : itemId;
          }).join(' → ');
        }
        return question.answers.map(item => item.text).join(' → ');
        
      case 'matching':
        if (question.correctAnswers && Array.isArray(question.correctAnswers)) {
          return question.correctAnswers.map(pair => {
            const leftItem = question.leftItems.find(item => item.id === pair.left);
            const rightItem = question.rightItems.find(item => item.id === pair.right);
            return `${leftItem ? leftItem.text : pair.left} ↔ ${rightItem ? rightItem.text : pair.right}`;
          }).join(', ');
        }
        return 'N/A';
        
      case 'statement_judgement':
        const statements = question.answers || question["row answers"];
        if (statements && Array.isArray(statements)) {
          return statements.map(st =>
            `${st.text.substring(0, 50) + '...'}: ${st.correctAnswers ? 'Đúng' : 'Sai'}`
          ).join(', ');
        }
        return 'N/A';
        
      case 'passage_judgement':
        if (question.questions && Array.isArray(question.questions)) {
          return question.questions.map(q => 
            `${q.statement.substring(0, 50) + '...'}: ${q.correct ? 'Đúng' : 'Sai'}`
          ).join(', ');
        }
        return 'N/A';
        
      default:
        return 'N/A';
    }
  }

  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  showTableOfContents() {
    if (!this.currentQuiz || !this.currentQuiz.questions) {
      this.showAlert('Lỗi', 'Không có dữ liệu câu hỏi để hiển thị mục lục.', 'error');
      return;
    }

    this.updateTableOfContentsStats();
    this.generateTableOfContentsList();
    
    // Ensure submit button stays hidden if quiz is completed
    if (this.isShowingResults) {
      this.submitAnswer.style.display = 'none';
    }
    
    this.tableOfContentsModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  hideTableOfContents() {
    this.tableOfContentsModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    
    // Ensure submit button stays hidden if quiz is completed
    if (this.isShowingResults) {
      this.submitAnswer.style.display = 'none';
    }
  }

  updateTableOfContentsStats() {
    const totalQuestions = this.currentQuiz.questions.length;
    const answeredCount = this.userAnswers.filter(answer => answer && answer.length > 0).length;
    const unansweredCount = totalQuestions - answeredCount;

    this.tocTotalQuestions.textContent = totalQuestions;
    this.tocAnsweredQuestions.textContent = answeredCount;
    this.tocUnansweredQuestions.textContent = unansweredCount;
    this.tocUnansweredBadge.textContent = unansweredCount;

    // Auto-uncheck filter if no unanswered questions and filter is active
    if (unansweredCount === 0 && this.tocFilterActive) {
      this.tocFilterUnanswered.checked = false;
      this.tocFilterActive = false;
      this.tocFilterUnanswered.closest('.toc-filter-checkbox').classList.remove('checked');
      this.generateTableOfContentsList();
    }
  }

  generateTableOfContentsList() {
    this.tocQuestionList.innerHTML = '';

    this.currentQuiz.questions.forEach((question, index) => {
      const isAnswered = this.userAnswers[index] && this.userAnswers[index].length > 0;
      const isCurrent = index === this.currentQuestionIndex;
      
      // Skip answered questions if filter is active
      if (this.tocFilterActive && isAnswered) {
        return;
      }
      
      const questionItem = document.createElement('div');
      questionItem.className = 'toc-question-item';
      if (isAnswered) questionItem.classList.add('answered');
      if (isCurrent) questionItem.classList.add('current');
      
      // Truncate question text if too long
      const questionText = question.question || question.title || 'Câu hỏi';
      const truncatedText = this.truncateText(questionText, 80);
      
      questionItem.innerHTML = `
        <div class="toc-question-number">${index + 1}</div>
        <div class="toc-question-text ${truncatedText !== questionText ? 'truncated' : ''}" title="${questionText}">
          ${truncatedText}
        </div>
        <div class="toc-question-status ${isCurrent ? 'current' : (isAnswered ? 'answered' : 'unanswered')}">
          ${isCurrent ? 'Hiện tại' : (isAnswered ? 'Đã làm' : 'Chưa làm')}
        </div>
      `;
      
      questionItem.addEventListener('click', () => this.jumpToQuestion(index));
      
      this.tocQuestionList.appendChild(questionItem);
    });
    
    // Show message if no questions match the filter
    if (this.tocFilterActive && this.tocQuestionList.children.length === 0) {
      const noResults = document.createElement('div');
      noResults.style.cssText = 'padding: 1.5rem; text-align: center; color: #64748b; font-style: italic;';
      noResults.textContent = 'Không có câu chưa làm nào.';
      this.tocQuestionList.appendChild(noResults);
    }
  }

  truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }

  jumpToQuestion(questionIndex) {
    if (questionIndex < 0 || questionIndex >= this.currentQuiz.questions.length) {
      return;
    }

    // Do NOT auto-save when navigating - answers are already saved when user interacts
    // this.autoSaveCurrentAnswer();

    // Update current question index
    this.currentQuestionIndex = questionIndex;

    // Load the new question
    this.loadQuestion();

    // Hide table of contents
    this.hideTableOfContents();
  }

  toggleTocFilter() {
    this.tocFilterActive = this.tocFilterUnanswered.checked;
    
    // Update button visual state
    if (this.tocFilterActive) {
      this.tocFilterUnanswered.closest('.toc-filter-checkbox').classList.add('checked');
    } else {
      this.tocFilterUnanswered.closest('.toc-filter-checkbox').classList.remove('checked');
    }
    
    // Regenerate the list with the new filter state
    this.generateTableOfContentsList();
  }

  toggleReviewFilter() {
    this.reviewFilterActive = this.reviewFilterIncorrect.checked;
    
    // Update button visual state
    if (this.reviewFilterActive) {
      this.reviewFilterIncorrect.closest('.review-filter-checkbox').classList.add('checked');
    } else {
      this.reviewFilterIncorrect.closest('.review-filter-checkbox').classList.remove('checked');
    }
    
    // Regenerate the review with the new filter state
    this.showReview();
  }
}

// Global functions for button handlers
window.handleReviewClick = function() {
  
  if (window.quizManager) {
    try {
      window.quizManager.showReview();
    } catch (error) {
      console.error('Error calling showReview:', error);
    }
  } else {
    console.error('quizManager not found');
  }
};

window.handleRestartClick = function() {
  if (window.quizManager) {
    window.quizManager.restartCurrentQuiz();
  } else {
    console.error('quizManager not found');
  }
};

// Image zoom functionality
window.zoomImage = function(src) {
  // Create modal if it doesn't exist
  let modal = document.getElementById('imageZoomModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'imageZoomModal';
    modal.className = 'image-zoom-modal';
    modal.innerHTML = `
      <span class="image-zoom-close">&times;</span>
      <img src="" alt="Zoomed image">
    `;

    // Close on click
    modal.addEventListener('click', function(e) {
      if (e.target === modal || e.target.classList.contains('image-zoom-close')) {
        modal.classList.remove('active');
      }
    });

    // Close on escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        modal.classList.remove('active');
      }
    });

    document.body.appendChild(modal);
  }

  // Set image source and show modal
  modal.querySelector('img').src = src;
  modal.classList.add('active');
};

window.handleBackToResults = function() {
  if (window.quizManager) {
    window.quizManager.showQuizResults();
  } else {
    console.error('quizManager not found');
  }
};

// Test function to verify everything works
window.testReviewFunction = function() {
  if (window.quizManager && window.quizManager.showReview) {
    console.log('✅ All checks passed, calling showReview...');
    window.quizManager.showReview();
  } else {
    console.log('❌ Test failed - missing quizManager or showReview method');
  }
};

// Initialize quiz manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded, initializing quizManager...');
  window.quizManager = new QuizManager();
  console.log('quizManager initialized:', !!window.quizManager);
});
