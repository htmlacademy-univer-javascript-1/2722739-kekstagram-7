import {sendPicture} from './api.js';
import {showSuccessMessage, showErrorMessage, showFileError} from './message.js';
import {loadPreview, resetImageEditor} from './image-editor.js';

const MAX_HASHTAGS = 5;
const HASHTAG_PATTERN = /^#[\p{L}\p{Nd}]{1,19}$/u;

const uploadForm = document.querySelector('.img-upload__form');
const fileInput = uploadForm.querySelector('.img-upload__input');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const submitButton = uploadForm.querySelector('.img-upload__submit');
const hashtagInput = uploadForm.querySelector('.text__hashtags');
const descriptionInput = uploadForm.querySelector('.text__description');

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorClass: 'img-upload__field-wrapper--invalid',
  successClass: 'img-upload__field-wrapper--valid',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextTag: 'span',
  errorTextClass: 'img-upload__field-error',
}, false);

let hashtags = [];

const validateHashtagFormat = () => hashtags.every((hashtag) => HASHTAG_PATTERN.test(hashtag));

const validateHashtagCount = () => hashtags.length <= MAX_HASHTAGS;

const validateUniqueHashtags = () => {
  const lowerCaseHashtags = hashtags.map((hashtag) => hashtag.toLowerCase());
  return new Set(lowerCaseHashtags).size === hashtags.length;
};

pristine.addValidator(hashtagInput, validateHashtagFormat, 'Хэш-тег должен начинаться с # и содержать от 1 до 19 букв или цифр после решётки');
pristine.addValidator(hashtagInput, validateHashtagCount, `Укажите не больше ${MAX_HASHTAGS} хэш-тегов`);
pristine.addValidator(hashtagInput, validateUniqueHashtags, 'Хэш-теги не должны повторяться');

let uploadController = null;

const onUploadFormKeydown = (event) => {
  if (event.key === 'Escape') {
    uploadForm.reset();
  }
};

const resetValidation = () => {
  hashtags = [];
  pristine.reset();
  // Pristine удаляет сообщения, а ссылки на них в полях нужно очистить отдельно.
  [fileInput, hashtagInput, descriptionInput].forEach((input) => {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
  });
};

const onUploadFormReset = () => {
  if (uploadController) {
    uploadController.abort();
    uploadController = null;
  }
  submitButton.disabled = false;
  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');
  document.removeEventListener('keydown', onUploadFormKeydown);
  resetImageEditor();
  resetValidation();
};

const onTextFieldKeydown = (event) => {
  if (event.key === 'Escape') {
    event.stopPropagation();
  }
};

const openUploadForm = () => {
  uploadOverlay.classList.remove('hidden');
  document.body.classList.add('modal-open');
  document.addEventListener('keydown', onUploadFormKeydown);
};

const onFileInputChange = () => {
  const file = fileInput.files[0];
  if (!file) {
    uploadForm.reset();
    return;
  }

  loadPreview(file)
    .then(() => {
      if (file === fileInput.files[0]) {
        openUploadForm();
      }
    })
    .catch(() => {
      if (file === fileInput.files[0]) {
        uploadForm.reset();
        showFileError();
      }
    });
};

const onUploadFormSubmit = (event) => {
  event.preventDefault();
  if (submitButton.disabled) {
    return;
  }

  const text = hashtagInput.value.trim();
  hashtags = text ? text.split(/\s+/) : [];
  if (!pristine.validate()) {
    return;
  }

  resetValidation();
  submitButton.disabled = true;
  uploadController = new AbortController();
  const {signal} = uploadController;

  sendPicture(new FormData(uploadForm), signal)
    .then(() => {
      if (!signal.aborted) {
        uploadController = null;
        uploadForm.reset();
        showSuccessMessage();
      }
    })
    .catch(() => {
      if (!signal.aborted) {
        uploadController = null;
        submitButton.disabled = false;
        showErrorMessage();
      }
    });
};

fileInput.addEventListener('change', onFileInputChange);
uploadForm.addEventListener('reset', onUploadFormReset);
hashtagInput.addEventListener('keydown', onTextFieldKeydown);
descriptionInput.addEventListener('keydown', onTextFieldKeydown);
uploadForm.addEventListener('submit', onUploadFormSubmit);
