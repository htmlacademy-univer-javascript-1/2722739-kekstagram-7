const MIN_SCALE = 25;
const MAX_SCALE = 100;
const SCALE_STEP = 25;
const EFFECTS = {
  chrome: {filter: 'grayscale', min: 0, max: 1, step: 0.1, unit: ''},
  sepia: {filter: 'sepia', min: 0, max: 1, step: 0.1, unit: ''},
  marvin: {filter: 'invert', min: 0, max: 100, step: 1, unit: '%'},
  phobos: {filter: 'blur', min: 0, max: 3, step: 0.1, unit: 'px'},
  heat: {filter: 'brightness', min: 1, max: 3, step: 0.1, unit: ''},
};

const preview = document.querySelector('.img-upload__preview img');
const defaultPreview = preview.src;
const effectPreviews = document.querySelectorAll('.effects__preview');
const smallerButton = document.querySelector('.scale__control--smaller');
const biggerButton = document.querySelector('.scale__control--bigger');
const scaleInput = document.querySelector('.scale__control--value');
const effectsList = document.querySelector('.effects__list');
const effectLevel = document.querySelector('.img-upload__effect-level');
const levelInput = effectLevel.querySelector('.effect-level__value');
const slider = effectLevel.querySelector('.effect-level__slider');

let currentScale = MAX_SCALE;
let currentEffect = null;

const setPreview = (url) => {
  if (preview.src !== defaultPreview) {
    URL.revokeObjectURL(preview.src);
  }
  preview.src = url;
  const background = url === defaultPreview ? '' : `url("${url}")`;
  effectPreviews.forEach((image) => {
    image.style.backgroundImage = background;
  });
};

const loadPreview = (file) => {
  setPreview(URL.createObjectURL(file));
  return preview.decode();
};

const setScale = (scale) => {
  currentScale = scale;
  scaleInput.value = `${scale}%`;
  preview.style.transform = `scale(${scale / MAX_SCALE})`;
};

const onSmallerButtonClick = () => {
  if (currentScale > MIN_SCALE) {
    setScale(currentScale - SCALE_STEP);
  }
};

const onBiggerButtonClick = () => {
  if (currentScale < MAX_SCALE) {
    setScale(currentScale + SCALE_STEP);
  }
};

const resetEffect = () => {
  currentEffect = null;
  effectLevel.classList.add('hidden');
  preview.style.filter = '';
  levelInput.value = '';
};

const onSliderUpdate = (values) => {
  if (currentEffect) {
    const level = values[0];
    levelInput.value = level;
    preview.style.filter = `${currentEffect.filter}(${level}${currentEffect.unit})`;
  }
};

const onEffectChange = (event) => {
  if (event.target.value === 'none') {
    resetEffect();
    return;
  }

  currentEffect = EFFECTS[event.target.value];
  const {min, max, step} = currentEffect;
  effectLevel.classList.remove('hidden');
  slider.noUiSlider.updateOptions({
    range: {min, max},
    step,
    start: max,
  });
};

const resetImageEditor = () => {
  setPreview(defaultPreview);
  setScale(MAX_SCALE);
  resetEffect();
};

noUiSlider.create(slider, {
  range: {min: 0, max: 1},
  start: 1,
  connect: 'lower',
  handleAttributes: [{'aria-label': 'Интенсивность эффекта'}],
});

slider.noUiSlider.on('update', onSliderUpdate);
effectsList.addEventListener('change', onEffectChange);
smallerButton.addEventListener('click', onSmallerButtonClick);
biggerButton.addEventListener('click', onBiggerButtonClick);

export {loadPreview, resetImageEditor};
