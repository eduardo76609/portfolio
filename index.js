$(document).ready(function () {
  $("#myCanvas").tagcanvas({
    textColour: "#ffffff",
    maxSpeed: 0.05,
    freezeActive: true,
    shuffleTags: true,
    shape: "sphere",
    zoom: 1.0,
    textHeight: 25,
    noSelect: true,
    initial: [0.3, -0.1],
    activeCursor: "pointer",
  });
});

console.log("funciona");

var circle = document.querySelectorAll(".circle");

var tl = new TimelineMax({ repeat: -1, yoyo: true });

tl.staggerFromTo(
  circle,
  1,
  {
    autoAlpha: 0,
    scale: 0.1,
  },
  {
    autoAlpha: 1,
    scale: 1,
    bezier: {
      type: "soft",
      values: [
        { x: -50, y: -50 }, // P1
        { x: -100, y: 0 }, // P2
        { x: -50, y: 50 }, // P3
        { x: 50, y: -50 }, // P4
        { x: 100, y: 0 }, // P5
        { x: 50, y: 50 }, // P6
        { x: 0, y: 0 }, // P7
      ],
    },
    stagger: 0.1,
  }
);

const div_profile = document.getElementById("div_profile");
const div_description_skills = document.getElementById(
  "div_description_skills"
);
const div_experience = document.getElementById("div_experience");
const div_contact_me = document.getElementById("div_contact_me");
const div_loading = document.getElementById("div_loading");

// remove the last 4
div_description_skills.parentNode.removeChild(div_description_skills);
div_experience.parentNode.removeChild(div_experience);
div_contact_me.parentNode.removeChild(div_contact_me);
div_loading.parentNode.removeChild(div_loading);

const section_profile = document.getElementById("section_profile");
section_profile.addEventListener("click", function () {
  div_profile.parendNode.appendChild(div_profile); //
  div_description_skills.parentNode.removeChild(div_description_skills);
  div_experience.parentNode.removeChild(div_experience);
  div_contact_me.parentNode.removeChild(div_contact_me);
  div_loading.parentNode.removeChild(div_loading);
});

const section_description_skills = document.getElementById(
  "section_description_skills"
);
section_description_skills.addEventListener("click", function () {
  div_profile.parentNode.removeChild(div_profile);
  div_description_skills.appendChild(div_description_skills); //
  div_experience.parentNode.removeChild(div_experience);
  div_contact_me.parentNode.removeChild(div_contact_me);
  div_loading.parentNode.removeChild(div_loading);
});

const section_experience = document.getElementById("section_experience");
section_experience.addEventListener("click", function () {});

const section_contact_me = document.getElementById("section_contact_me");
section_contact_me.addEventListener("click", function () {});

//
//div_experience.parentNode.removeChild(div_experience);

//
//div_contact_me.parentNode.removeChild(div_contact_me);

//
//div_loading.parentNode.removeChild(div_loading);
