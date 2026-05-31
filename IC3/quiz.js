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

  showLevelOptions(level) {
    const levelNames = {
      '1': 'Cơ bản',
      '2': 'Trung cấp', 
      '3': 'Nâng cao'
    };
    
    this.selectedLevel = level;
    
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

  selectQuiz(quiz) {
    this.currentQuiz = quiz;
    this.startQuiz();
  }

  async loadQuizData() {
    try {
      const response = await fetch('data.json');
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
    this.shuffledQuestions = {}; // Reset shuffled questions cache
    this.quizStartTime = Date.now();
    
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
    
    // Add event listeners to options
    this.addOptionListeners(questionToDisplay);
    
    // Restore previously selected answer if exists
    this.restoreAnswer(question, questionToDisplay);
    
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
        // Restore ordering by rearranging items
        const orderedItems = document.querySelectorAll('.ordering-item');
        const container = document.getElementById('orderingContainer');
        
        // Create a map of item ID to element
        const itemMap = new Map();
        orderedItems.forEach(item => {
          itemMap.set(item.dataset.item, item);
        });
        
        // Clear container and reorder according to saved answer
        container.innerHTML = '';
        savedAnswer.forEach(itemId => {
          const item = itemMap.get(itemId);
          if (item) {
            container.appendChild(item);
          }
        });
        
        // Update numbering
        this.updateOrderingNumbers();
        break;
        
      case 'matching':
        // Restore matching pairs
        this.currentMatches = savedAnswer.map(answer => {
          const [left, right] = answer.split('-');
          return { left, right };
        });
        
        // Restore visual state
        this.currentMatches.forEach(match => {
          const leftItem = document.querySelector(`#dragSource .draggable-item[data-item="${match.left}"]`);
          const dropZone = document.querySelector(`#dropZones .drop-zone[data-target="${match.right}"]`);
          
          if (leftItem && dropZone) {
            // Hide left item
            leftItem.style.display = 'none';
            
            // Find the item text
            const itemText = leftItem.dataset.text || '';
            
            // Update drop zone
            this.updateDropZoneVisual(dropZone, itemText, match.left);
          }
        });
        
        // Update status
        const statusDiv = document.getElementById('dragDropStatus');
        if (statusDiv && this.currentMatches.length > 0) {
          statusDiv.textContent = `Đã nối: ${this.currentMatches.length} cặp. ${this.currentMatches.length === originalQuestion.correctPairs.length ? 'Hoàn thành!' : 'Tiếp tục kéo các thiết bị còn lại.'}`;
          statusDiv.style.color = this.currentMatches.length === originalQuestion.correctPairs.length ? '#10b981' : '#3b82f6';
        }
        break;
        
      case 'statement_judgement':
        // Restore statement judgments
        savedAnswer.forEach(answer => {
          const optionElement = document.querySelector(`.statement-option[data-statement="${answer.statementId}"][data-value="${answer.answer ? 'true' : 'false'}"]`);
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
    if (this.currentQuiz.settings && this.currentQuiz.settings.shuffleOptions) {
      if (questionCopy.type === 'single_choice' || questionCopy.type === 'multiple_choice' || questionCopy.type === 'true_false') {
        questionCopy.answers = this.shuffleArray([...questionCopy.answers]);

      } else if (questionCopy.type === 'ordering') {
        questionCopy.answers = this.shuffleArray([...questionCopy.answers]);

      } else if (questionCopy.type === 'matching') {
        questionCopy.leftItems = this.shuffleArray([...questionCopy.leftItems]);
        questionCopy.rightItems = this.shuffleArray([...questionCopy.rightItems]);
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
            ${question.answers.map(option => `
              <div class="option-item" data-option="${option.id}">
                <div class="option-input"></div>
                <div class="option-text">${option.text}</div>
              </div>
            `).join('')}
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
              <div class="ordering-item" data-item="${item.id}" draggable="true">
                <div class="drag-handle">⋮⋮</div>
                <div class="item-number">${index + 1}</div>
                <div class="item-text">${item.text}</div>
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
                        <span style="font-weight: 500;">${item.text}</span>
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
                        <span style="color: #374151; font-weight: 600;">${item.text}</span>
                      </div>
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
            ${question.statements.map(statement => `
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
        this.handleMatchingQuestion(question);
        break;
      case 'statement_judgement':
        this.handleStatementJudgementQuestion(question);
        break;
      case 'passage_judgement':
        this.handlePassageJudgementQuestion(question);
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
    const items = container.querySelectorAll('.ordering-item');
    let draggedItem = null;

    items.forEach(item => {
      item.addEventListener('dragstart', (e) => {
        draggedItem = item;
        item.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
      });

      item.addEventListener('dragend', () => {
        item.classList.remove('dragging');
      });

      item.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        
        const afterElement = this.getDragAfterElement(container, e.clientY);
        if (afterElement == null) {
          container.appendChild(draggedItem);
        } else {
          container.insertBefore(draggedItem, afterElement);
        }
      });

      item.addEventListener('drop', (e) => {
        e.preventDefault();
        this.updateOrderingNumbers();
        // Auto-save after reordering
        this.autoSaveCurrentAnswer();
      });
    });
  }

  handleMatchingQuestion(question) {
    const draggableItems = document.querySelectorAll('.draggable-item');
    const dropZones = document.querySelectorAll('.drop-zone');
    const statusDiv = document.getElementById('dragDropStatus');
    
    let matches = [];
    let draggedElement = null;

    // Create return zone for dragging items back
    this.createLeftSideReturnZone();

    const updateStatus = () => {
      if (matches.length === 0) {
        statusDiv.textContent = 'Kéo thiết bị từ bên trái và thả vào chức năng tương ứng bên phải.';
        statusDiv.style.color = '#64748b';
      } else {
        statusDiv.textContent = `Đã nối: ${matches.length} cặp. ${matches.length === question.correctPairs.length ? 'Hoàn thành!' : 'Tiếp tục kéo các thiết bị còn lại.'}`;
        statusDiv.style.color = matches.length === question.correctPairs.length ? '#10b981' : '#3b82f6';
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

        // Check if target zone is occupied (has an item) - check both data and visual state
        const targetMatch = matches.find(m => m.right === targetId);
        const targetDroppedItem = zone.querySelector('.dropped-item');
        const targetEmptyPlaceholder = zone.querySelector('.empty-placeholder');
        const targetZoneOccupied = targetMatch !== undefined && 
                                  targetDroppedItem.style.display === 'flex' && 
                                  targetEmptyPlaceholder.style.display === 'none';
        
        if (sourceZoneId && sourceZoneId !== targetId) {
          // This is dragging from one zone to another
          const sourceZone = document.querySelector(`#dropZones .drop-zone[data-target="${sourceZoneId}"]`);
          
          if (targetZoneOccupied && sourceZone) {
            // SWAP: Both zones have items, swap them
            const targetItemId = targetMatch.left;
            
            // Find target item's text
            let targetItemText = '';
            const targetDroppedItem = zone.querySelector('.draggable-from-right');
            if (targetDroppedItem) {
              targetItemText = targetDroppedItem.dataset.text || '';
            }
            
            // Update matches: swap the right values
            matches = matches.map(match => {
              if (match.left === draggedItemId) {
                return { left: draggedItemId, right: targetId };
              } else if (match.left === targetItemId) {
                return { left: targetItemId, right: sourceZoneId };
              }
              return match;
            });
            
            // Update visual states: swap items with animation
            this.updateDropZoneVisual(zone, itemText, draggedItemId);
            this.updateDropZoneVisual(sourceZone, targetItemText, targetItemId);
            
            // Add swap animation feedback
            zone.style.animation = 'swapPulse 0.6s ease-in-out';
            sourceZone.style.animation = 'swapPulse 0.6s ease-in-out';
            
            setTimeout(() => {
              zone.style.animation = '';
              sourceZone.style.animation = '';
            }, 600);
            
          } else {
            // NORMAL MOVE: Target zone is empty, move item
            // Remove existing match for this dragged item
            matches = matches.filter(match => match.left !== draggedItemId);
            
            // Remove any existing match for this target zone (shouldn't exist if empty, but just in case)
            matches = matches.filter(match => match.right !== targetId);
            
            // Add new match
            matches.push({
              left: draggedItemId,
              right: targetId
            });
            
            // Clear source zone
            if (sourceZone) {
              this.clearDropZone(sourceZone);
            }
            
            // Update target zone with the new item
            this.updateDropZoneVisual(zone, itemText, draggedItemId);
          }
        } else {
          // This is dragging from left side or same zone
          // Remove existing match for this dragged item
          matches = matches.filter(match => match.left !== draggedItemId);
          
          // Remove any existing match for this target zone
          matches = matches.filter(match => match.right !== targetId);
          
          // Add new match
          matches.push({
            left: draggedItemId,
            right: targetId
          });
          
          // Update visual state
          this.updateDropZoneVisual(zone, itemText, draggedItemId);
          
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
  }

  updateDropZoneVisual(zone, itemText, itemId) {
    const droppedItem = zone.querySelector('.dropped-item');
    const emptyPlaceholder = zone.querySelector('.empty-placeholder');
    
    // First, clear any existing content
    droppedItem.innerHTML = '';
    
    // Hide empty placeholder, show dropped item
    emptyPlaceholder.style.display = 'none';
    droppedItem.style.display = 'flex';
    
    // Create the new dropped item content
    droppedItem.innerHTML = `
      <div class="draggable-from-right" 
           draggable="true" 
           data-item="${itemId}"
           data-text="${itemText}"
           data-source-zone="${zone.dataset.target}"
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
        const orderedItems = document.querySelectorAll('.ordering-item');
        userAnswer = Array.from(orderedItems).map(item => item.dataset.item);
        break;
        
      case 'matching':
        if (this.currentMatches && this.currentMatches.length > 0) {
          userAnswer = this.currentMatches.map(match => `${match.left}-${match.right}`);
        }
        break;
        
      case 'statement_judgement':
        const selectedStatements = document.querySelectorAll('.statement-option.selected-true, .statement-option.selected-false');
        userAnswer = Array.from(selectedStatements).map(option => ({
          statementId: option.dataset.statementId,
          answer: option.classList.contains('selected-true')
        }));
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

    // Auto-save current answer first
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
          if (userAnswer.length === 0) {
            this.showAlert('Cảnh báo', 'Vui lòng sắp xếp các mục!', 'warning');
            return;
          }
          break;
          
        case 'matching':
          if (!userAnswer || userAnswer.length === 0) {
            this.showAlert('Cảnh báo', 'Vui lòng nối các cặp phù hợp!', 'warning');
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
        console.log('Ordering check - userAnswer:', userAnswer);
        console.log('Ordering check - correctAnswers:', question.correctAnswers);
        const isCorrect = userAnswer.length === question.correctAnswers.length &&
                         userAnswer.every((id, index) => id === question.correctAnswers[index]);
        console.log('Ordering check - isCorrect:', isCorrect);
        return isCorrect;
        
      case 'matching':
        // Check if all matches are correct
        const userMatches = userAnswer.map(answer => {
          const [left, right] = answer.split('-');
          return { left, right };
        });
        
        const correctMatches = question.correctPairs;
        if (userMatches.length !== correctMatches.length) return false;
        
        return userMatches.every(userMatch => 
          correctMatches.some(correctMatch => 
            userMatch.left === correctMatch.left && userMatch.right === correctMatch.right
          )
        );
        
      case 'statement_judgement':
        // Check each statement judgment
        return userAnswer.every(answer => {
          const statement = question.statements.find(s => s.id === answer.statement);
          return statement && statement.correct === (answer.value === 'true');
        });
        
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
    const orderedItems = container.querySelectorAll('.ordering-item');
    
    // Store user's order before disabling
    const userOrder = Array.from(orderedItems).map(item => item.dataset.item);
    
    // Disable drag and drop
    orderedItems.forEach(item => {
      item.draggable = false;
      item.style.cursor = 'default';
      const dragHandle = item.querySelector('.drag-handle');
      if (dragHandle) {
        dragHandle.style.display = 'none';
      }
    });
    
    // Rebuild container to show correct order with indicators
    container.innerHTML = '';
    
    question.correctAnswers.forEach((correctItemId, index) => {
      const originalItem = Array.from(orderedItems).find(item => item.dataset.item === correctItemId);
      if (originalItem) {
        const clonedItem = originalItem.cloneNode(true);
        clonedItem.classList.remove('dragging');
        clonedItem.draggable = false;
        clonedItem.style.cursor = 'default';
        
        // Update number to show correct position
        const numberElement = clonedItem.querySelector('.item-number');
        if (numberElement) {
          numberElement.textContent = index + 1;
        }
        
        // Hide drag handle
        const dragHandle = clonedItem.querySelector('.drag-handle');
        if (dragHandle) {
          dragHandle.style.display = 'none';
        }
        
        // Check if user had this item in correct position
        const userPosition = userOrder.indexOf(correctItemId);
        const wasCorrect = userPosition === index;
        
        if (wasCorrect) {
          clonedItem.classList.add('correct');
        } else {
          clonedItem.classList.add('incorrect');
        }
        
        container.appendChild(clonedItem);
      }
    });
    
    // Add a result message explaining the correct order
    const resultDiv = document.createElement('div');
    resultDiv.className = 'ordering-result';
    resultDiv.innerHTML = `
      <div style="margin-top: 1rem; padding: 1rem; background: #f0f9ff; border-radius: 8px; border-left: 4px solid #3b82f6;">
        <p style="margin: 0; color: #1e3a8a; font-weight: 500;">
          ${isCorrect ? '✅ Bạn đã sắp xếp đúng thứ tự!' : '❌ Thứ tự đúng như sau:'}
        </p>
        <p style="margin: 0.5rem 0 0 0; color: #64748b; font-size: 0.9rem;">
          Thứ tự đúng: ${question.correctAnswers.map((id, index) => {
            const item = question.answers.find(item => item.id === id);
            return `${index + 1}. ${item ? item.text : id}`;
          }).join(' → ')}
        </p>
      </div>
    `;
    
    container.appendChild(resultDiv);
  }

  showMatchingAnswerResult(isCorrect, question) {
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
    
    // Update drop zones with correct/incorrect colors
    dropZones.forEach(zone => {
      const targetId = zone.dataset.target;
      const droppedItem = zone.querySelector('.dropped-item');
      const emptyPlaceholder = zone.querySelector('.empty-placeholder');
      
      if (droppedItem.style.display === 'flex' && droppedItem.querySelector('.draggable-from-right')) {
        // Find the match for this zone
        const match = this.currentMatches ? this.currentMatches.find(m => m.right === targetId) : null;
        
        if (match) {
          const isCorrectMatch = question.correctPairs.some(correct => 
            correct.left === match.left && correct.right === match.right
          );
          
          const draggableElement = droppedItem.querySelector('.draggable-from-right');
          if (draggableElement) {
            if (isCorrectMatch) {
              zone.style.background = '#d1fae5';
              zone.style.borderColor = '#10b981';
              draggableElement.style.background = 'linear-gradient(135deg, #10b981, #34d399)';
            } else {
              zone.style.background = '#fee2e2';
              zone.style.borderColor = '#ef4444';
              draggableElement.style.background = 'linear-gradient(135deg, #ef4444, #f87171)';
            }
          }
        }
      } else {
        // Show correct answer for empty zones
        const correctMatch = question.correctPairs.find(correct => correct.right === targetId);
        if (correctMatch) {
          const leftItem = question.leftItems.find(item => item.id === correctMatch.left);
          
          emptyPlaceholder.style.display = 'none';
          droppedItem.style.display = 'flex';
          droppedItem.innerHTML = `
            <div style="background: linear-gradient(135deg, #6b7280, #9ca3af); 
                         color: white; 
                         border-radius: 6px; 
                         padding: 0.5rem 0.75rem; 
                         display: flex; 
                         align-items: center; 
                         gap: 0.5rem;
                         box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                         opacity: 0.7;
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
            </div>
          `;
          
          zone.style.background = '#f3f4f6';
          zone.style.borderColor = '#9ca3af';
          zone.style.borderStyle = 'solid';
        }
      }
    });
    
    // Show result message
    const correctCount = this.currentMatches ? this.currentMatches.filter(match => 
      question.correctPairs.some(correct => 
        correct.left === match.left && correct.right === match.right
      )
    ).length : 0;
    
    statusDiv.innerHTML = `
      <div style="padding: 1rem; background: ${isCorrect ? '#d1fae5' : '#fee2e2'}; border-radius: 8px; border-left: 4px solid ${isCorrect ? '#10b981' : '#ef4444'};">
        <p style="margin: 0; color: ${isCorrect ? '#065f46' : '#991b1b'}; font-weight: 600;">
          ${isCorrect ? '✅ Hoàn thành! Bạn đã kéo thả đúng tất cả các cặp.' : `⚠️ Đúng ${correctCount}/${question.correctPairs.length} cặp.`}
        </p>
        ${!isCorrect ? `
          <p style="margin: 0.5rem 0 0 0; color: #64748b; font-size: 0.9rem;">
            Các cặp đúng: ${question.correctPairs.map(match => {
              const leftItem = question.leftItems.find(item => item.id === match.left);
              const rightItem = question.rightItems.find(item => item.id === match.right);
              return `${leftItem?.text || match.left} → ${rightItem?.text || match.right}`;
            }).join(', ')}
          </p>
        ` : ''}
      </div>
    `;
  }

  showStatementJudgementAnswerResult(isCorrect, question) {
    const statementItems = document.querySelectorAll('.statement-item');
    
    statementItems.forEach(item => {
      const statementId = item.dataset.statement;
      const statement = question.statements.find(s => s.id === statementId);
      const selectedOption = item.querySelector('.statement-option.selected-true, .statement-option.selected-false');
      
      if (statement && selectedOption) {
        const isCorrect = statement.correct === (selectedOption.dataset.value === 'true');
        
        if (isCorrect) {
          selectedOption.classList.add('correct');
        } else {
          selectedOption.classList.add('incorrect');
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

  loadNextQuestion() {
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

      const resultData = {
        studentName: userData.fullName,
        typeExam: typeExamMap[this.quizMode] || 'TRAINING',
        class: userData.class,
        school: userData.school,
        score: score,
        answers: answers
      };

      const response = await fetch('http://localhost:3000/api/results/submit', {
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
          
          ${question.answers && Array.isArray(question.answers) ? `
            <div style="margin-bottom: 1rem;">
              <div style="color: #374151; font-weight: 600; margin-bottom: 0.5rem;">Chi tiết các lựa chọn:</div>
              <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                ${question.answers.map(option => {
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
                  
                  return `
                    <div style="border: 2px solid; border-radius: 8px; padding: 0.75rem; ${optionStyle}">
                      ${icon}${option.text}
                    </div>
                  `;
                }).join('')}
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
    this.showReviewModal();
  }

  restartCurrentQuiz() {
    this.isShowingResults = false;
    this.startQuiz();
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
        // For statement judgement, userAnswer should be array of objects with statement and value
        if (Array.isArray(userAnswer)) {
          return userAnswer.map(answer => {
            if (typeof answer === 'object' && answer.statement) {
              const statement = question.statements.find(st => st.id === answer.statement);
              const statementText = statement ? statement.text.substring(0, 50) + '...' : answer.statement;
              const value = answer.value !== undefined ? (answer.value ? 'Đúng' : 'Sai') : 'N/A';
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
        if (question.correctAnswers && Array.isArray(question.correctAnswers)) {
          return question.correctAnswers.map(answerId => {
            const option = question.answers.find(opt => opt.id === answerId);
            return option ? option.text : answerId;
          }).join(', ');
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
        if (question.correctPairs && Array.isArray(question.correctPairs)) {
          return question.correctPairs.map(pair => {
            const leftItem = question.leftItems.find(item => item.id === pair.left);
            const rightItem = question.rightItems.find(item => item.id === pair.right);
            return `${leftItem ? leftItem.text : pair.left} ↔ ${rightItem ? rightItem.text : pair.right}`;
          }).join(', ');
        }
        return 'N/A';
        
      case 'statement_judgement':
        if (question.statements && Array.isArray(question.statements)) {
          return question.statements.map(st => 
            `${st.text.substring(0, 50) + '...'}: ${st.correct ? 'Đúng' : 'Sai'}`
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

    // Auto-save current answer before jumping
    this.autoSaveCurrentAnswer();
    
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
