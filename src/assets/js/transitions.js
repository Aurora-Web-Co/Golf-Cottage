document.addEventListener("click", (e) => {
  const link = e.target.closest("a[href]");
  if (
    !link ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    link.target === "_blank" ||
    link.hostname !== location.hostname ||
    link.href === location.href ||
    link.hash
  )
    return;

  e.preventDefault();
  const dest = link.href;
  document.body.classList.add("page-leaving");
  setTimeout(() => {
    window.location.href = dest;
  }, 300);
});
