let selectedTemplate = "Modern";
let resumeData = null;


// 1. Navigation
function nextStep(step) {

    document.querySelectorAll(".page, .step").forEach(item => {
        item.classList.remove("active");
    });

    document.getElementById("page" + step).classList.add("active");
    document.getElementById("step" + step).classList.add("active");

    window.scrollTo(0, 0);
}


// 2. Template selection
function selectTemplate(element, template) {

    document.querySelectorAll(".template").forEach(item => {
        item.classList.remove("selected");
    });

    element.classList.add("selected");
    selectedTemplate = template;
}


// 3. Security
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// 4. Display resume sections
function renderSection(title, content) {

    if (!Array.isArray(content) || content.length === 0) {
        return "";
    }

    let items = "";

    if (title === "Projects" || title === "Experience") {

        items = content.map(item => {

            if (typeof item === "string") {
                return `<p>${escapeHTML(item)}</p>`;
            }

            let heading = item.name || item.title || "";
            let details = [item.company, item.dates].filter(Boolean).join(" | ");

            return `
                <div style="margin-bottom:15px;">
                    <h3 style="font-size:13px;margin-bottom:6px;">
                        ${escapeHTML(heading)}
                    </h3>

                    <p style="font-size:13px;color:#555;">
                        ${escapeHTML(details)}
                    </p>

                    ${(item.bullets || []).map(bullet => `
                        <p style="font-size:13px;margin:5px 0;">
                            • ${escapeHTML(bullet)}
                        </p>
                    `).join("")}
                </div>
            `;

        }).join("");

    }else if (title === "Skills") {
    items = `<p style="font-size:13px;line-height:1.6;">
        ${content.map(escapeHTML).join(" • ")}
    </p>`;
    } else {

        items = content.map(item => `
            <p style="font-size:13px;margin:6px 0;line-height:1.6;">
                • ${escapeHTML(item)}
            </p>
        `).join("");
    }

    let color = selectedTemplate === "Modern" ? "#087f8c" :
                selectedTemplate === "Professional" ? "#17365d" : "#333333";

    return `
        <section style="margin-top:12px;">
            <h2 style="
                font-size:12px;
                padding-bottom:6px;
                margin-bottom:12px;
                color:${color};
                border-bottom:1px solid ${color};
                text-transform:uppercase;
                letter-spacing:1px;
            ">${title}</h2>

            ${items}
        </section>
    `;
}


// 5. Resume templates
function renderResume(data) {

    const contact = data.contact || {};

    const contactHTML = [
        contact.email,
        contact.phone,
        contact.address,
        contact.linkedin,
        contact.portfolio
    ].filter(Boolean).map(item => `
        <span style="margin-right:10px;">
            ${escapeHTML(item)}
        </span>
    `).join("");

    const sections = [
        renderSection("Professional Summary", data.summary ? [data.summary] : []),
        renderSection("Education", data.education),
        renderSection("Experience", data.experience),
        renderSection("Skills", data.skills),
        renderSection("Projects", data.projects),
        renderSection("Achievements", data.achievements),
        renderSection("Languages", data.languages)
    ].join("");

    let style = "";
    let header = "";


    // MODERN TEMPLATE
    if (selectedTemplate === "Modern") {

        style = `
            font-family:Arial,sans-serif;
            background:white;
            color:#263238;
            padding:22px;
            border-top:7px solid #087f8c;
            line-height:1.6;
        `;

        header = `
            <div style="margin-bottom:25px;">
                <h1 style="color:#087f8c;font-size:30px;margin-bottom:5px;">
                    ${escapeHTML(data.name)}
                </h1>

                <h3 style="font-size:15px;color:#555;margin-bottom:12px;">
                    ${escapeHTML(data.role)}
                </h3>

                <div style="font-size:12px;color:#555;line-height:2;">
                    ${contactHTML}
                </div>
            </div>
        `;
    }


    // PROFESSIONAL TEMPLATE
    else if (selectedTemplate === "Professional") {

        style = `
            font-family:Arial,sans-serif;
            background:white;
            color:#202b3c;
            padding:22px;
            border:1px solid #dce2ea;
            line-height:1.6;
        `;

        header = `
            <div style="
                background:#17365d;
                color:white;
                padding:23px;
                margin:-38px -38px 25px;
            ">
                <h1 style="font-size:27px;margin-bottom:6px;">
                    ${escapeHTML(data.name)}
                </h1>

                <div style="font-size:14px;margin-bottom:10px;">
                    ${escapeHTML(data.role)}
                </div>

                <div style="font-size:11px;line-height:2;color:#e5eaf2;">
                    ${contactHTML}
                </div>
            </div>
        `;
    }


    // MINIMAL TEMPLATE
    else {

        style = `
            font-family:Georgia,serif;
            background:white;
            color:#222;
            padding:22px;
            border:1px solid #ddd;
            line-height:1.4;
        `;

        header = `
            <div style="
                text-align:center;
                padding-bottom:10px;
                border-bottom:2px solid #333;
                margin-bottom:12px;
            ">
                <h1 style="font-size:28px;margin-bottom:6px;">
                    ${escapeHTML(data.name)}
                </h1>

                <div style="font-size:14px;margin-bottom:9px;">
                    ${escapeHTML(data.role)}
                </div>

                <div style="font-size:11px;line-height:2;">
                    ${contactHTML}
                </div>
            </div>
        `;
    }

    return `
        <div style="${style}">
            ${header}
            ${sections}
        </div>
    `;
}


// 6. Generate resume
async function generateResume() {

    const ids = [
        "name", "email", "phone", "linkedin", "portfolio",
        "city", "education", "role", "experience", "skills",
        "projects", "achievements", "languages"
    ];

    const user = {};

    ids.forEach(id => {
        let key = id === "city" ? "address" :
                  id === "education" ? "edu" : id;

        user[key] = document.getElementById(id).value.trim();
    });

    user.template = selectedTemplate;

    if (!user.name || !user.email || !user.edu || !user.role) {
        alert("Please complete Name, Email, Education and Target Job Role.");
        return;
    }

    const button = document.querySelector("#page2 .primary");

    button.disabled = true;
    button.textContent = "AI is creating your resume...";

    try {

        const response = await fetch(
            "http://127.0.0.1:8000/generate-resume",
            {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(user)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof result.detail === "string"
                    ? result.detail
                    : JSON.stringify(result.detail)
            );
        }

        if (!result.success || !result.resume) {
            throw new Error("AI did not return a valid resume.");
        }

        resumeData = result.resume;

        document.getElementById("resumePreview").innerHTML =
            renderResume(resumeData);

        nextStep(3);

    } catch (error) {

        console.error("Resume Error:", error);
        alert("Resume generation failed: " + error.message);

    } finally {

        button.disabled = false;
        button.textContent = "Generate Resume →";
    }
}


// 7. Download PDF
function downloadResume() {

    const element = document.getElementById("resumePreview");

    const options = {
        margin: [3,3,3,3],
        filename: "My_Resume.pdf",
        image: {type: "jpeg", quality: 1},
        html2canvas: {
            scale: 1.5,
            useCORS: true,
            scrollY: 0
        },
        jsPDF: {
            unit: "mm",
            format: "a4",
            orientation: "portrait"
        },
        pagebreak: {
            mode: ["css", "legacy"],
            avoid: [".resume-section", "section"]
        }
    };

    html2pdf().set(options).from(element).save();
}
