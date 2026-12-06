// 404 page: the split-flap board rolls to 404.
import { flapBoard } from "./motion.js";
document.documentElement.classList.add("js");
flapBoard([...document.querySelectorAll("[data-flaps]")], { spins: 2 });
