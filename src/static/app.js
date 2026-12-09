document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");

  function showMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = type;
    messageDiv.classList.remove("hidden");

    setTimeout(() => {
      messageDiv.classList.add("hidden");
    }, 5000);
  }

  function renderActivities(activities) {
    activitiesList.replaceChildren();
    while (activitySelect.options.length > 1) {
      activitySelect.remove(1);
    }

    Object.entries(activities).forEach(([name, details]) => {
      const activityCard = document.createElement("div");
      activityCard.className = "activity-card";

      const spotsLeft = details.max_participants - details.participants.length;
      const title = document.createElement("h4");
      title.textContent = name;
      const description = document.createElement("p");
      description.textContent = details.description;
      const schedule = document.createElement("p");
      schedule.innerHTML = "<strong>Schedule:</strong> ";
      schedule.append(document.createTextNode(details.schedule));
      const availability = document.createElement("p");
      availability.innerHTML = "<strong>Availability:</strong> ";
      availability.append(document.createTextNode(`${spotsLeft} spots left`));
      const participantsHeading = document.createElement("p");
      participantsHeading.innerHTML = "<strong>Participants:</strong>";
      const participantsList = document.createElement("ul");
      participantsList.className = "participants-list";

      if (details.participants.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.textContent = "No participants yet";
        participantsList.appendChild(emptyItem);
      } else {
        details.participants.forEach((email) => {
          const participant = document.createElement("li");
          const participantEmail = document.createElement("span");
          participantEmail.textContent = email;
          const unregisterButton = document.createElement("button");
          unregisterButton.className = "unregister-button";
          unregisterButton.type = "button";
          unregisterButton.setAttribute("aria-label", `Unregister ${email} from ${name}`);
          unregisterButton.title = "Unregister participant";
          unregisterButton.innerHTML = `
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v7m4-7v7" />
            </svg>
          `;
          unregisterButton.addEventListener("click", async () => {
            unregisterButton.disabled = true;
            try {
              const response = await fetch(
                `/activities/${encodeURIComponent(name)}/participants/${encodeURIComponent(email)}`,
                { method: "DELETE" }
              );
              const result = await response.json();

              if (!response.ok) {
                showMessage(result.detail || "An error occurred", "error");
                unregisterButton.disabled = false;
                return;
              }

              await fetchActivities();
              showMessage(result.message, "success");
            } catch (error) {
              showMessage("Failed to unregister participant. Please try again.", "error");
              unregisterButton.disabled = false;
              console.error("Error unregistering participant:", error);
            }
          });
          participant.append(participantEmail, unregisterButton);
          participantsList.appendChild(participant);
        });
      }

      activityCard.append(
        title,
        description,
        schedule,
        availability,
        participantsHeading,
        participantsList
      );
      activitiesList.appendChild(activityCard);

      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      activitySelect.appendChild(option);
    });
  }

  // Function to fetch activities from API
  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();

      renderActivities(activities);
    } catch (error) {
      activitiesList.innerHTML = "<p>Failed to load activities. Please try again later.</p>";
      console.error("Error fetching activities:", error);
    }
  }

  // Handle form submission
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const activity = document.getElementById("activity").value;

    try {
      const response = await fetch(
        `/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (response.ok) {
        await fetchActivities();
        showMessage(result.message, "success");
        signupForm.reset();
      } else {
        showMessage(result.detail || "An error occurred", "error");
      }
    } catch (error) {
      showMessage("Failed to sign up. Please try again.", "error");
      console.error("Error signing up:", error);
    }
  });

  // Initialize app
  fetchActivities();
});
