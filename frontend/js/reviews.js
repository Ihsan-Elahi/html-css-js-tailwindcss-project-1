(() => {
  const REVIEWS_KEY = "mission-demo-reviews";
  const initialReviews = [
    {
      id: "review-ali-raza",
      name: "Ali Raza",
      location: "Grower, Punjab",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&h=160&fit=crop&crop=faces",
      product: "Fertilizers",
      rating: 5,
      text: "The team helped us choose a nutrition plan that suited our soil and our crop. We have a dependable partner through every season.",
      status: "approved",
      date: "2026-08-10",
    },
    {
      id: "review-samina-noor",
      name: "Samina Noor",
      location: "Farm owner, Lahore",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&h=160&fit=crop&crop=faces",
      product: "Certified seeds",
      rating: 5,
      text: "Their certified seeds and practical advice made a real difference to our planning. The service is thoughtful and reliable.",
      status: "approved",
      date: "2026-08-22",
    },
    {
      id: "review-hassan-mahmood",
      name: "Hassan Mahmood",
      location: "Dealer, Faisalabad",
      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=160&h=160&fit=crop&crop=faces",
      product: "Crop protection",
      rating: 5,
      text: "We appreciate getting clear recommendations and quality crop protection products from one trusted local team.",
      status: "approved",
      date: "2026-09-04",
    },
  ];

  const getAll = () => {
    try {
      const stored = localStorage.getItem(REVIEWS_KEY);
      if (stored === null) {
        localStorage.setItem(REVIEWS_KEY, JSON.stringify(initialReviews));
        return initialReviews.map((review) => ({ ...review }));
      }
      const reviews = JSON.parse(stored);
      return Array.isArray(reviews) ? reviews.map((review) => {
        const seeded = initialReviews.find((item) => item.id === review.id);
        return { ...seeded, ...review, image: review.image || seeded?.image || "" };
      }) : [];
    } catch (error) {
      console.error("Unable to load demo reviews:", error);
      return [];
    }
  };

  const saveAll = (reviews) => {
    try {
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
      window.dispatchEvent(new CustomEvent("mission:reviews-updated"));
      return true;
    } catch (error) {
      console.error("Unable to save demo reviews:", error);
      return false;
    }
  };

  const renderTestimonials = () => {
    const target = document.querySelector("[data-testimonial-list]");
    if (!target) return;

    const approved = getAll().filter((review) => review.status === "approved");
    if (!approved.length) {
      target.innerHTML = '<p class="col-span-full py-10 text-center text-circle">Farmer stories will appear here soon.</p>';
      return;
    }

    target.replaceChildren(...approved.map((review) => {
      const figure = document.createElement("figure");
      figure.className = "testimonial-card";

      const header = document.createElement("div");
      header.className = "mb-5 flex items-center gap-4";
      const avatar = review.image ? document.createElement("img") : document.createElement("span");
      avatar.className = review.image
        ? "h-16 w-16 rounded-full border-4 border-white object-cover shadow"
        : "grid h-16 w-16 place-items-center rounded-full border-4 border-white bg-overlay font-bold text-primary shadow";
      avatar.setAttribute("aria-hidden", "true");
      if (review.image) {
        avatar.src = review.image;
        avatar.alt = "";
        avatar.loading = "lazy";
      } else {
        avatar.textContent = String(review.name || "F").trim().charAt(0).toUpperCase();
      }
      const quote = document.createElement("span");
      quote.className = "quote-mark";
      quote.setAttribute("aria-hidden", "true");
      quote.textContent = "“";
      header.append(avatar, quote);

      const blockquote = document.createElement("blockquote");
      blockquote.className = "text-base leading-8 text-circle";
      blockquote.textContent = `“${review.text || ""}”`;
      const caption = document.createElement("figcaption");
      caption.className = "testimonial-name";
      const name = document.createElement("strong");
      name.textContent = review.name || "Customer";
      const location = document.createElement("span");
      location.textContent = review.location || review.product || "Verified customer";
      caption.append(name, location);
      figure.append(header, blockquote, caption);
      return figure;
    }));
  };

  window.DairaReviews = { getAll, saveAll };
  renderTestimonials();
  window.addEventListener("mission:reviews-updated", renderTestimonials);
  window.addEventListener("storage", (event) => {
    if (event.key === REVIEWS_KEY) renderTestimonials();
  });
})();
