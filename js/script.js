/**
 * Planify — Responsive Product Pricing Cards
 * Vanilla JavaScript for:
 *   1. Monthly / Yearly billing toggle with dynamic price & savings updates
 *   2. Accessible aria-pressed states and arrow-key navigation
 *   3. "Choose Plan" confirmation dialog with focus restoration
 */

(function () {
  "use strict";

  // Select billing toggle elements
  const billingToggleGroup = document.querySelector(".billing-toggle");
  const billingButtons = document.querySelectorAll("[data-billing]");
  const billingStatus = document.getElementById("billing-status");

  // Select dynamic pricing elements inside all three cards
  const priceAmounts = document.querySelectorAll(".price-amount");
  const pricePeriods = document.querySelectorAll(".price-period");
  const priceSavings = document.querySelectorAll(".price-savings");

  // Select CTA buttons and confirmation modal elements
  const choosePlanButtons = document.querySelectorAll("[data-choose-plan]");
  const modalBackdrop = document.getElementById("confirmation-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalDoneBtn = document.getElementById("modal-done-btn");
  const selectedPlanNameEl = document.getElementById("selected-plan-name");
  const selectedBillingCycleEl = document.getElementById("selected-billing-cycle");
  const summaryPlanEl = document.getElementById("summary-plan");
  const summaryCycleEl = document.getElementById("summary-cycle");
  const summaryPriceEl = document.getElementById("summary-price");
  const summarySavingsRowEl = document.getElementById("summary-savings-row");
  const summarySavingsEl = document.getElementById("summary-savings");

  // Track active billing cycle, swap timer, and the button that opened the modal
  let currentBilling = "monthly";
  let priceUpdateTimer = null;
  let lastTriggerButton = null;

  // Respect the user's reduced-motion preference in JS animations too
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Default helper copy shown on cards during Monthly billing
  const MONTHLY_HELPER_TEXT = "Billed monthly · Flexible cancel";

  /**
   * Formats a raw numeric amount in Indian Rupee format (e.g., 1198 -> "1,198").
   */
  function formatINR(amount) {
    return Number(amount).toLocaleString("en-IN");
  }

  /**
   * Updates the pricing cards, toggle buttons, aria-pressed states,
   * and live billing announcement to match the selected billing cycle.
   *
   * @param {"monthly" | "yearly"} cycle
   */
  function updateBillingCycle(cycle) {
    if (cycle !== "monthly" && cycle !== "yearly") {
      return;
    }

    const isYearly = cycle === "yearly";
    const changed = cycle !== currentBilling;
    currentBilling = cycle;

    // 1. Update slider visual class on the toggle wrapper
    if (billingToggleGroup) {
      billingToggleGroup.classList.toggle("is-yearly", isYearly);
    }

    // 2. Update button active styles and aria-pressed accessibility attributes
    billingButtons.forEach((button) => {
      const isSelected = button.dataset.billing === cycle;
      button.classList.toggle("is-active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    // 3. Update every card's displayed price simultaneously from HTML data attributes
    if (priceUpdateTimer) {
      window.clearTimeout(priceUpdateTimer);
      priceUpdateTimer = null;
    }

    if (changed && !prefersReducedMotion.matches) {
      priceAmounts.forEach((amountEl) => amountEl.classList.add("is-updating"));
      priceUpdateTimer = window.setTimeout(() => {
        priceAmounts.forEach((amountEl) => {
          const nextPrice = isYearly ? amountEl.dataset.yearly : amountEl.dataset.monthly;
          amountEl.textContent = nextPrice;
          amountEl.classList.remove("is-updating");
        });
        priceUpdateTimer = null;
      }, 120);
    } else {
      priceAmounts.forEach((amountEl) => {
        const nextPrice = isYearly ? amountEl.dataset.yearly : amountEl.dataset.monthly;
        amountEl.textContent = nextPrice;
        amountEl.classList.remove("is-updating");
      });
    }

    // 4. Update "per month" / "per year" labels
    pricePeriods.forEach((periodEl) => {
      periodEl.textContent = isYearly
        ? periodEl.dataset.yearlyLabel
        : periodEl.dataset.monthlyLabel;
    });

    // 5. Show or reset yearly savings indicators on each card
    priceSavings.forEach((savingsEl) => {
      if (isYearly) {
        savingsEl.textContent = savingsEl.dataset.savingsText;
        savingsEl.classList.add("is-active-savings");
      } else {
        savingsEl.textContent = MONTHLY_HELPER_TEXT;
        savingsEl.classList.remove("is-active-savings");
      }
    });

    // 6. Announce the update politely for screen readers and users
    if (billingStatus) {
      if (isYearly) {
        billingStatus.textContent =
          "Showing yearly prices — you save approximately 20% compared to monthly billing.";
        billingStatus.classList.add("is-yearly-note");
      } else {
        billingStatus.textContent =
          "Showing monthly prices. Switch to Yearly to save approximately 20%.";
        billingStatus.classList.remove("is-yearly-note");
      }
    }
  }

  /**
   * Reads the selected card's price and exact savings data,
   * populates the confirmation modal, and displays it accessibly.
   *
   * @param {HTMLButtonElement} button
   */
  function openPlanConfirmation(button) {
    const planName = button.dataset.planName || "Selected";
    const card = button.closest(".pricing-card");
    if (!card || !modalBackdrop) {
      return;
    }

    const amountEl = card.querySelector(".price-amount");
    const isYearly = currentBilling === "yearly";
    const cycleLabel = isYearly ? "Yearly" : "Monthly";
    const displayPrice = amountEl
      ? isYearly
        ? amountEl.dataset.yearly
        : amountEl.dataset.monthly
      : "";
    const unitLabel = isYearly ? "per year" : "per month";

    // Calculate annual savings dynamically from data-monthly-raw and data-yearly-raw
    const monthlyRaw = amountEl ? Number(amountEl.dataset.monthlyRaw) : 0;
    const yearlyRaw = amountEl ? Number(amountEl.dataset.yearlyRaw) : 0;
    const annualSavings = monthlyRaw * 12 - yearlyRaw;

    // Populate modal text content safely (no innerHTML injection)
    selectedPlanNameEl.textContent = planName;
    selectedBillingCycleEl.textContent = cycleLabel;
    summaryPlanEl.textContent = planName;
    summaryCycleEl.textContent = cycleLabel;
    summaryPriceEl.textContent = `₹${displayPrice} ${unitLabel}`;

    if (isYearly && annualSavings > 0) {
      summarySavingsEl.textContent = `Save ₹${formatINR(annualSavings)} (~20%)`;
      summarySavingsRowEl.hidden = false;
    } else {
      summarySavingsRowEl.hidden = true;
    }

    // Store trigger so focus returns to it when the modal closes
    lastTriggerButton = button;

    modalBackdrop.hidden = false;
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    // Move keyboard focus into the dialog
    if (modalDoneBtn) {
      modalDoneBtn.focus();
    }
  }

  /**
   * Closes the confirmation modal and restores focus to the triggering button.
   */
  function closePlanConfirmation() {
    if (!modalBackdrop || modalBackdrop.hidden) {
      return;
    }

    modalBackdrop.hidden = true;
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    if (lastTriggerButton) {
      lastTriggerButton.focus();
      lastTriggerButton = null;
    }
  }

  // Attach click and arrow-key listeners to the Monthly / Yearly toggle buttons
  billingButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      updateBillingCycle(button.dataset.billing);
    });

    button.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        const nextIndex = (index + 1) % billingButtons.length;
        const nextButton = billingButtons[nextIndex];
        nextButton.focus();
        updateBillingCycle(nextButton.dataset.billing);
      }
    });
  });

  // Attach click listeners to every "Choose Plan" button
  choosePlanButtons.forEach((button) => {
    button.addEventListener("click", () => {
      openPlanConfirmation(button);
    });
  });

  // Close modal via close button, Done button, backdrop click, or Escape key
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closePlanConfirmation);
  }

  if (modalDoneBtn) {
    modalDoneBtn.addEventListener("click", closePlanConfirmation);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) {
        closePlanConfirmation();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closePlanConfirmation();
      return;
    }

    // Keep keyboard Tab focus trapped inside the confirmation modal while open
    if (event.key === "Tab" && modalBackdrop && !modalBackdrop.hidden) {
      const focusable = [modalCloseBtn, modalDoneBtn].filter(Boolean);
      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Initialize default state cleanly on page load
  updateBillingCycle("monthly");
})();
