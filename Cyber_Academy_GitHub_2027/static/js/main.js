(() => {
  const DATA = window.ACADEMY_DATA || {};
  const courses = DATA.courses || [];
  const books = DATA.books || [];
  const chapters = DATA.chapters || [];
  const toast = document.getElementById('toast');
  let toastTimer;
  const completed = JSON.parse(localStorage.getItem('cyberAcademyCompleted') || '{}');
  const lessonModal = document.getElementById('lessonModal');
  let activeCourse = null, activeIndex = 0;
  const courseDetailPage = document.getElementById('courseDetailPage');
  const lessonChoiceGrid = document.getElementById('lessonChoiceGrid');
  const shortcutModal = document.getElementById('shortcutModal');
  let activeChapter = null;

  function notify(message) {
    toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }
  function copyText(value) {
    const text = String(value ?? '');
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(() => notify('تم النسخ بنجاح.')).catch(() => fallbackCopy(text));
    fallbackCopy(text);
  }
  function fallbackCopy(text) {
    const area=document.createElement('textarea'); area.value=text; area.style.position='fixed'; area.style.opacity='0';
    document.body.appendChild(area); area.select(); let ok=false; try { ok=document.execCommand('copy'); } catch (_) {}
    area.remove(); notify(ok ? 'تم النسخ بنجاح.' : 'تعذر النسخ تلقائياً؛ حدد النص وانسخه.');
  }
  function key(courseId,index){return `${courseId}:${index}`;}
  function courseDone(course){return course.lessons.filter((_,i)=>completed[key(course.id,i)]).length;}
  function updateProgress(){
    courses.forEach(course=>{
      const percent=Math.round(courseDone(course)/course.lessons.length*100);
      const bar=document.querySelector(`[data-progress="${course.id}"]`), label=document.querySelector(`[data-progress-label="${course.id}"]`);
      if(bar)bar.style.width=`${percent}%`; if(label)label.textContent=`${percent}%`;
    });
  }
  function fillList(id,items){const list=document.getElementById(id);list.innerHTML='';(items||[]).forEach(t=>{const li=document.createElement('li');li.textContent=t;list.appendChild(li);});}
  function renderCourseCards(){
    const grid=document.getElementById('courseGrid'); if(!grid)return; grid.innerHTML='';
    courses.forEach((course,i)=>{
      const card=document.createElement('article'); card.className='course-card'; card.dataset.courseCard=''; card.dataset.title=course.title; card.dataset.category=course.category;
      card.dataset.search=(course.title+' '+course.category+' '+course.description).toLowerCase();
      card.innerHTML=`<div class="course-top"><span class="course-symbol">${String(i+1).padStart(2,'0')}</span><span class="level"></span></div><span class="category"></span><h3></h3><p></p><div class="progress-label"><span>إنجازك في هذا المسار</span><strong data-progress-label=""></strong></div><div class="progress-track"><span data-progress=""></span></div><button class="text-btn" type="button">استعراض الدروس <span>←</span></button>`;
      card.querySelector('.level').textContent=course.level; card.querySelector('.category').textContent=course.category; card.querySelector('h3').textContent=course.title; card.querySelector('p').textContent=course.description;
      card.querySelector('[data-progress-label]').dataset.progressLabel=course.id; card.querySelector('[data-progress]').dataset.progress=course.id;
      card.querySelector('.course-symbol').textContent=['🐧','🪟','🌐','🛡️','🐍','🧰','🔧'][i]||String(i+1).padStart(2,'0'); card.querySelector('button').addEventListener('click',()=>openCourse(course.id)); grid.appendChild(card);
    });
    const count=document.getElementById('courseCount'); if(count)count.textContent=courses.length;
    const lessonCount=document.getElementById('lessonCount'); if(lessonCount)lessonCount.textContent=courses.reduce((sum,c)=>sum+c.lessons.length,0);
  }
  function renderLesson(){
    if(!activeCourse)return; const lesson=activeCourse.lessons[activeIndex];
    document.getElementById('modalCategory').textContent=`${activeCourse.category} • ${lesson[1]}`;
    document.getElementById('modalTitle').textContent=lesson[0];
    document.getElementById('modalMeta').textContent=`الدرس ${activeIndex+1} من ${activeCourse.lessons.length} • ${activeCourse.title}`;
    document.getElementById('lessonDescription').textContent=lesson[2];
    document.getElementById('lessonCode').textContent=lesson[3];
    document.getElementById('lessonExplanation').textContent=lesson[4];
    fillList('lessonObjectives',lesson[5]); fillList('lessonSteps',lesson[6]);
    document.getElementById('lessonPractice').textContent=lesson[7]||'أعد تنفيذ المثال في بيئة تدريبية آمنة.'; fillList('lessonReview',lesson[8]);
    const tabs=document.getElementById('lessonTabs'); tabs.innerHTML='';
    activeCourse.lessons.forEach((item,index)=>{const b=document.createElement('button');b.className=`lesson-tab${index===activeIndex?' active':''}${completed[key(activeCourse.id,index)]?' done':''}`;b.textContent=`${index+1}. ${item[0]}`;b.addEventListener('click',()=>{activeIndex=index;renderLesson();});tabs.appendChild(b);});
    document.getElementById('prevLesson').disabled=activeIndex===0; document.getElementById('nextLesson').disabled=activeIndex===activeCourse.lessons.length-1;
  }
  function openCourse(id){
    activeCourse=courses.find(c=>c.id===id); if(!activeCourse)return;
    document.getElementById('courseDetailLabel').textContent=activeCourse.category+' • '+activeCourse.level;
    document.getElementById('courseCrumbTitle').textContent=activeCourse.title;
    const visualIcons={linux:'🐧',windows:'🪟',network:'🌐',cybersecurity:'🛡️',python:'🐍'};
    document.querySelector('#courseVisual .course-visual-icon').textContent=visualIcons[activeCourse.id]||'💻';
    document.querySelector('#courseVisual strong').textContent=activeCourse.title;
    document.querySelector('#courseVisual small').textContent='شرح مبسط • أمثلة عملية • تدريب ومراجعة';
    document.getElementById('courseDetailTitle').textContent=activeCourse.title;
    document.getElementById('courseDetailDescription').textContent='اختر الدرس الذي تريد تعلمه. ستجد الشرح والأوامر والأمثلة والتطبيق والتدريب داخل كل درس.';
    lessonChoiceGrid.innerHTML='';
    activeCourse.lessons.forEach((lesson,index)=>{
      const b=document.createElement('button'); b.type='button'; b.className='lesson-choice-card';
      const done=!!completed[key(activeCourse.id,index)];
      b.innerHTML=`<span class="lesson-choice-number">${String(index+1).padStart(2,'0')}</span><span class="lesson-choice-copy"><strong></strong><small></small></span><span class="lesson-choice-state">${done?'✓ مكتمل':'فتح الدرس ←'}</span>`;
      b.querySelector('strong').textContent=lesson[0]; b.querySelector('small').textContent=lesson[1]||'درس تعليمي';
      b.addEventListener('click',()=>{activeIndex=index;renderLesson();lessonModal.classList.add('open');lessonModal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';});
      lessonChoiceGrid.appendChild(b);
    });
    document.getElementById('courseGrid').hidden=true;
    document.getElementById('searchInput').parentElement.hidden=true;
    document.getElementById('emptyState').hidden=true;
    courseDetailPage.hidden=false; document.body.style.overflow='hidden';
  }
  document.getElementById('backToCourses').addEventListener('click',()=>{courseDetailPage.hidden=true;document.getElementById('courseGrid').hidden=false;document.getElementById('searchInput').parentElement.hidden=false;document.body.style.overflow='';});
  function closeModal(modal){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');if(!document.querySelector('.modal.open'))document.body.style.overflow=(!courseDetailPage.hidden||!chapterArea.hidden)?'hidden':'';}
  document.querySelectorAll('[data-close-modal]').forEach(b=>b.addEventListener('click',()=>closeModal(lessonModal)));
  document.getElementById('copyLessonCode').addEventListener('click',()=>copyText(document.getElementById('lessonCode').textContent));
  document.getElementById('prevLesson').addEventListener('click',()=>{if(activeIndex>0){activeIndex--;renderLesson();}});
  document.getElementById('nextLesson').addEventListener('click',()=>{if(activeIndex<activeCourse.lessons.length-1){activeIndex++;renderLesson();}});
  document.getElementById('completeLesson').addEventListener('click',()=>{if(!activeCourse)return;completed[key(activeCourse.id,activeIndex)]=true;localStorage.setItem('cyberAcademyCompleted',JSON.stringify(completed));updateProgress();renderLesson();notify('تم حفظ إنجازك على هذا الجهاز. أحسنت!');});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelectorAll('.modal.open').forEach(m=>closeModal(m));}});

  const search=document.getElementById('searchInput'), filter=document.getElementById('categoryFilter');
  function filterCourses(){const term=search.value.trim().toLowerCase();let visible=0;document.querySelectorAll('[data-course-card]').forEach(card=>{const course=courses.find(c=>c.title===card.dataset.title);const text=course?course.lessons.map(l=>l.flat(Infinity).join(' ')).join(' ').toLowerCase():'';const show=(!term||card.dataset.search.includes(term)||text.includes(term))&&(filter.value==='all'||card.dataset.category===filter.value);card.hidden=!show;if(show)visible++;});document.getElementById('emptyState').hidden=visible!==0;}
  search.addEventListener('input',filterCourses);filter.addEventListener('change',filterCourses);

  // Shortcut encyclopedia: six books, twenty-two chapters, searchable entries and one-tap copying.
  const bookGrid=document.getElementById('bookGrid'), chapterArea=document.getElementById('chapterArea'), chapterGrid=document.getElementById('chapterGrid');
  const shortcutSearch=document.getElementById('shortcutSearch');
  function chapterSearchText(ch){return [ch.title,ch.intro,...(ch.entries||[]).flatMap(e=>[e.description,e.keys]),...(ch.tips||[]),...(ch.exercises||[]).flatMap(x=>[x.title,...x.steps])].join(' ').toLowerCase();}
  function renderBooks(){bookGrid.innerHTML='';books.forEach(book=>{const count=chapters.filter(c=>c.book===book.id).length;const b=document.createElement('button');b.type='button';b.className='book-card';b.innerHTML=`<span class="book-number">الباب ${String(book.id).padStart(2,'0')}</span><h3></h3><p></p><span class="book-meta"></span>`;b.querySelector('h3').textContent=book.title;b.querySelector('p').textContent=book.description;b.querySelector('.book-meta').textContent=`${count} فصول تعليمية ←`;b.addEventListener('click',()=>selectBook(book.id));bookGrid.appendChild(b);});}
  function selectBook(id){const book=books.find(b=>b.id===id);if(!book)return;document.getElementById('selectedBookLabel').textContent=`المجال ${book.id}`;document.getElementById('selectedBookTitle').textContent=book.title;document.getElementById('bookCrumbTitle').textContent=book.title;document.getElementById('selectedBookDescription').textContent='اختر الموضوع الذي تريد فتحه، وستظهر لك التفاصيل والشرح في صفحة مستقلة.';bookGrid.hidden=true;chapterArea.hidden=false;renderChapters(id);document.body.style.overflow='hidden';}
  function renderChapters(bookId){chapterGrid.innerHTML='';const term=shortcutSearch.value.trim().toLowerCase();let visible=0;chapters.filter(c=>!bookId||c.book===bookId).forEach(ch=>{const hay=chapterSearchText(ch);if(term&&!hay.includes(term))return;visible++;const b=document.createElement('button');b.type='button';b.className='chapter-card';const entryCount=(ch.entries||[]).length;b.innerHTML=`<span class="chapter-number">الفصل ${String(ch.number).padStart(2,'0')}</span><h4></h4><p></p><span class="chapter-meta"></span>`;b.querySelector('h4').textContent=ch.title;b.querySelector('p').textContent=ch.intro||'تدريبات وإرشادات عملية.';b.querySelector('.chapter-meta').textContent=ch.exercises?`${ch.exercises.length} تدريبات تطبيقية`:ch.plan?`${ch.plan.length} أيام تدريب`:ch.tips?`${ch.tips.length} نصائح`:entryCount?`${entryCount} اختصاراً / أمراً`:'فتح الفصل';b.addEventListener('click',()=>openChapter(ch.number));chapterGrid.appendChild(b);});if(!visible){const p=document.createElement('p');p.className='empty-state';p.textContent='لا توجد نتائج داخل هذا الباب. جرّب كلمة بحث أخرى.';chapterGrid.appendChild(p);}}
  shortcutSearch.addEventListener('input',()=>{const term=shortcutSearch.value.trim();if(!term){chapterArea.hidden=true;bookGrid.hidden=false;renderBooks();return;}if(chapterArea.hidden||document.getElementById('selectedBookLabel').textContent==='نتائج البحث'){renderSearchResults();}else{const label=document.getElementById('selectedBookLabel').textContent;const m=label.match(/\d+/);renderChapters(m?Number(m[0]):null);}});
  function renderSearchResults(){const term=shortcutSearch.value.trim().toLowerCase();if(!term){bookGrid.innerHTML='';renderBooks();return;}bookGrid.innerHTML='';bookGrid.hidden=true;chapterArea.hidden=false;document.getElementById('selectedBookLabel').textContent='نتائج البحث';document.getElementById('selectedBookTitle').textContent='الفصول المطابقة';document.getElementById('bookCrumbTitle').textContent='نتائج البحث';document.getElementById('selectedBookDescription').textContent='نتائج البحث في أسماء الفصول والاختصارات والوظائف والأوامر.';chapterGrid.innerHTML='';let n=0;chapters.filter(c=>chapterSearchText(c).includes(term)).forEach(ch=>{n++;const b=document.createElement('button');b.className='chapter-card';b.type='button';b.innerHTML=`<span class="chapter-number">الفصل ${String(ch.number).padStart(2,'0')}</span><h4></h4><p></p><span class="chapter-meta"></span>`;b.querySelector('h4').textContent=ch.title;b.querySelector('p').textContent=ch.intro||'اضغط لعرض الشرح والاختصارات.';b.querySelector('.chapter-meta').textContent=`${(ch.entries||[]).length} اختصاراً / أمراً`;b.addEventListener('click',()=>openChapter(ch.number));chapterGrid.appendChild(b);});if(!n){const p=document.createElement('p');p.className='empty-state';p.textContent='لم نعثر على نتائج مطابقة.';chapterGrid.appendChild(p);}}
  document.getElementById('showAllBooks').addEventListener('click',()=>{chapterArea.hidden=true;bookGrid.hidden=false;shortcutSearch.value='';renderBooks();document.body.style.overflow='';});
  function openChapter(number){activeChapter=chapters.find(c=>c.number===number);if(!activeChapter)return;document.getElementById('chapterSearch').value='';renderChapterContent('');const idx=chapters.findIndex(c=>c.number===number);document.getElementById('prevChapter').disabled=idx===0;document.getElementById('nextChapter').disabled=idx===chapters.length-1;shortcutModal.classList.add('open');shortcutModal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
  function renderChapterContent(term){const ch=activeChapter;document.getElementById('shortcutModalBook').textContent=books.find(b=>b.id===ch.book)?.title||'موسوعة الاختصارات';document.getElementById('shortcutModalTitle').textContent=`الفصل ${ch.number}: ${ch.title}`;document.getElementById('shortcutModalIntro').textContent=ch.intro||'محتوى تدريبي ومرجعي لاختصارات الكمبيوتر.';const area=document.getElementById('shortcutChapterContent');area.innerHTML='';let count=0;const q=(term||'').toLowerCase();
    if(ch.entries&&ch.entries.length){const table=document.createElement('div');table.className='shortcut-table-wrap';const tableEl=document.createElement('table');tableEl.className='shortcut-table';const thead=document.createElement('thead');thead.innerHTML='<tr><th>الوظيفة</th><th>الاختصار / الأمر</th><th>نسخ</th></tr>';tableEl.appendChild(thead);const tbody=document.createElement('tbody');ch.entries.filter(e=>!q||(e.description+' '+e.keys).toLowerCase().includes(q)).forEach(e=>{count++;const tr=document.createElement('tr');const d=document.createElement('td');d.textContent=e.description;const k=document.createElement('td');const code=document.createElement('code');code.textContent=e.keys;k.appendChild(code);const a=document.createElement('td');const b=document.createElement('button');b.className='copy-btn';b.type='button';b.textContent='نسخ';b.addEventListener('click',()=>copyText(e.keys));a.appendChild(b);tr.append(d,k,a);tbody.appendChild(tr);});tableEl.appendChild(tbody);table.appendChild(tableEl);area.appendChild(table);}
    if(ch.exercises){ch.exercises.forEach(ex=>{const box=document.createElement('section');box.className='lesson-detail';const h=document.createElement('h3');h.textContent=ex.title;box.appendChild(h);const ol=document.createElement('ol');ex.steps.forEach(s=>{const li=document.createElement('li');li.textContent=s;ol.appendChild(li);});box.appendChild(ol);area.appendChild(box);count+=ex.steps.length;});}
    if(ch.tips){const box=document.createElement('section');box.className='lesson-detail';const h=document.createElement('h3');h.textContent='نصائح التعلم';box.appendChild(h);const ul=document.createElement('ul');ch.tips.forEach(s=>{const li=document.createElement('li');li.textContent=s;ul.appendChild(li);});box.appendChild(ul);area.appendChild(box);count+=ch.tips.length;}
    if(ch.plan){const box=document.createElement('section');box.className='lesson-detail';const h=document.createElement('h3');h.textContent='خطة تدريب لمدة سبعة أيام';box.appendChild(h);const ul=document.createElement('ul');ch.plan.forEach(p=>{const li=document.createElement('li');li.textContent=`${p.day}: ${p.topic}`;ul.appendChild(li);});box.appendChild(ul);area.appendChild(box);count+=ch.plan.length;}
    if(!count){const p=document.createElement('p');p.className='empty-state';p.textContent='لا توجد نتائج في هذا الفصل.';area.appendChild(p);}document.getElementById('chapterEntryCount').textContent=`${count} عنصر في العرض`;
    document.getElementById('copyChapter').textContent='نسخ محتوى الفصل';
  }
  document.getElementById('chapterSearch').addEventListener('input',e=>renderChapterContent(e.target.value));
  document.getElementById('copyChapter').addEventListener('click',()=>{if(!activeChapter)return;const text=[`الفصل ${activeChapter.number}: ${activeChapter.title}`,activeChapter.intro||'',...(activeChapter.entries||[]).map(e=>`${e.description}: ${e.keys}`),...(activeChapter.exercises||[]).flatMap(e=>[e.title,...e.steps]),...(activeChapter.tips||[]),...(activeChapter.plan||[]).map(p=>`${p.day}: ${p.topic}`)].filter(Boolean).join('\n');copyText(text);});
  function chapterNav(delta){if(!activeChapter)return;const idx=chapters.findIndex(c=>c.number===activeChapter.number);const next=chapters[idx+delta];if(next){activeChapter=next;document.getElementById('chapterSearch').value='';renderChapterContent('');document.getElementById('prevChapter').disabled=idx+delta===0;document.getElementById('nextChapter').disabled=idx+delta===chapters.length-1;}}
  document.getElementById('prevChapter').addEventListener('click',()=>chapterNav(-1));document.getElementById('nextChapter').addEventListener('click',()=>chapterNav(1));
  document.querySelectorAll('[data-close-shortcut]').forEach(b=>b.addEventListener('click',()=>closeModal(shortcutModal)));


  renderCourseCards();updateProgress();renderBooks();
  const shortcutCount=document.getElementById('shortcutCount');if(shortcutCount){const total=chapters.reduce((s,c)=>s+(c.entries||[]).length,0);shortcutCount.textContent=`${chapters.length} فصلاً • ${total} اختصاراً وأمراً`;} 
})();
