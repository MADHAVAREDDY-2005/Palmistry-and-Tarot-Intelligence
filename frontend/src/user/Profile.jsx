// import { useEffect, useState } from "react";
// import DashboardLayout from "../layouts/DashboardLayout";
// import api from "../services/api";
// import "./Profile.css";

// function Profile() {

//   const user = JSON.parse(localStorage.getItem("user"));

//   const [profile, setProfile] = useState(null);

//   const [editing, setEditing] = useState(false);

//   const [formData, setFormData] = useState({
//     full_name: "",
//     phone: "",
//     gender: "",
//     date_of_birth: "",
//     birth_time: "",
//     birth_place: "",
//     dominant_hand: "",
//     life_focus: "",
//     reading_style: "",
//   });

//   useEffect(() => {
//     loadProfile();
//   }, []);

//   const loadProfile = async () => {
//     try {
//       const response = await api.get(`/profile/${user.email}`);

//       setProfile(response.data);

//       setFormData(response.data);

//     } catch {
//       alert("Failed to load profile.");
//     }
//   };

//   const handleChange = (e) => {

//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value,
//     });

//   };

//   const saveProfile = async () => {

//     try {

//       const response = await api.put(`/profile/${user.email}`, formData);

//       alert(response.data.message);

//       setEditing(false);

//       loadProfile();

//     } catch {

//       alert("Update Failed");

//     }

//   };

//   if (!profile)
//     return <h2 style={{ textAlign: "center", marginTop: "120px" }}>Loading...</h2>;

//   return (

//     <DashboardLayout title="My Profile">

//       <div className="profile-container">

//         <div className="profile-header">

//           <div className="profile-avatar">

//             {profile.full_name
//               ? profile.full_name.charAt(0).toUpperCase()
//               : "U"}

//           </div>

//           <div>

//             <h2>{profile.full_name}</h2>

//             <p>{profile.role}</p>

//           </div>

//         </div>

//         <div className="profile-grid">

//           <div className="input-group">
//             <label>Full Name</label>
//             <input
//               name="full_name"
//               value={formData.full_name || ""}
//               disabled={!editing}
//               onChange={handleChange}
//             />
//           </div>

//           <div className="input-group">
//             <label>Email</label>
//             <input value={profile.email} disabled />
//           </div>

//           <div className="input-group">
//             <label>Phone Number</label>
//             <input
//               name="phone"
//               value={formData.phone || ""}
//               disabled={!editing}
//               onChange={handleChange}
//             />
//           </div>

//           <div className="input-group">
//             <label>Gender</label>

//             <select
//               name="gender"
//               value={formData.gender || ""}
//               disabled={!editing}
//               onChange={handleChange}
//             >
//               <option value="">Select Gender</option>
//               <option>Male</option>
//               <option>Female</option>
//               <option>Other</option>
//             </select>

//           </div>

//           <div className="input-group">
//             <label>Date of Birth</label>

//             <input
//               type="date"
//               name="date_of_birth"
//               value={formData.date_of_birth || ""}
//               disabled={!editing}
//               onChange={handleChange}
//             />

//           </div>

//           <div className="input-group">
//             <label>Birth Time</label>

//             <input
//               type="time"
//               name="birth_time"
//               value={formData.birth_time || ""}
//               disabled={!editing}
//               onChange={handleChange}
//             />

//           </div>

//           <div className="input-group">
//             <label>Birth Place</label>

//             <input
//               name="birth_place"
//               value={formData.birth_place || ""}
//               disabled={!editing}
//               onChange={handleChange}
//             />

//           </div>

//           <div className="input-group">
//             <label>Dominant Hand</label>

//             <select
//               name="dominant_hand"
//               value={formData.dominant_hand || ""}
//               disabled={!editing}
//               onChange={handleChange}
//             >
//               <option value="">Select</option>
//               <option>Right</option>
//               <option>Left</option>
//             </select>

//           </div>

//           <div className="input-group">
//             <label>Life Focus</label>

//             <select
//               name="life_focus"
//               value={formData.life_focus || ""}
//               disabled={!editing}
//               onChange={handleChange}
//             >
//               <option value="">Select</option>
//               <option>Career</option>
//               <option>Love</option>
//               <option>Health</option>
//               <option>Finance</option>
//               <option>Family</option>
//             </select>

//           </div>

//           <div className="input-group">
//             <label>Reading Style</label>

//             <select
//               name="reading_style"
//               value={formData.reading_style || ""}
//               disabled={!editing}
//               onChange={handleChange}
//             >
//               <option value="">Select</option>
//               <option>Direct</option>
//               <option>Gentle</option>
//               <option>Analytical</option>
//             </select>

//           </div>

//         </div>

//         <div className="profile-actions">

//           {!editing ? (

//             <button
//               className="save-btn"
//               onClick={() => {
//                 console.log("Editing enabled");
//                 setEditing(true);
//               }}
//             >
//               Edit Profile
//             </button>

//           ) : (

//             <button
//               className="save-btn"
//               onClick={saveProfile}
//             >
//               Save Changes
//             </button>

//           )}

//         </div>

//       </div>

//     </DashboardLayout>

//   );

// }

// export default Profile;








import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";
import { useToast } from "../components/ToastContext";
import "./Profile.css";

function Profile() {

  const user = JSON.parse(localStorage.getItem("user"));
  const showToast = useToast();

  const [profile, setProfile] = useState(null);

  const [editing, setEditing] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    gender: "",
    date_of_birth: "",
    birth_time: "",
    birth_place: "",
    dominant_hand: "",
    life_focus: "",
    reading_style: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await api.get(`/profile/${user.email}`);

      setProfile(response.data);

      setFormData(response.data);

    } catch {
      showToast("Failed to load profile.", "error");
    }
  };

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

  };

  const saveProfile = async () => {

    try {

      const response = await api.put(`/profile/${user.email}`, formData);

      showToast(response.data.message, "success");

      setEditing(false);

      loadProfile();

    } catch {

      showToast("Update Failed", "error");

    }

  };

  if (!profile)
    return <h2 style={{ textAlign: "center", marginTop: "120px" }}>Loading...</h2>;

  return (

    <DashboardLayout title="My Profile">

      <div className="profile-container">

        <div className="profile-header">

          <div className="profile-avatar">

            {profile.full_name
              ? profile.full_name.charAt(0).toUpperCase()
              : "U"}

          </div>

          <div>

            <h2>{profile.full_name}</h2>

            <p>{profile.role}</p>

          </div>

        </div>

        <div className="profile-grid">

          <div className="input-group">
            <label>Full Name</label>
            <input
              name="full_name"
              value={formData.full_name || ""}
              disabled={!editing}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <label>Email</label>
            <input value={profile.email} disabled />
          </div>

          <div className="input-group">
            <label>Phone Number</label>
            <input
              name="phone"
              value={formData.phone || ""}
              disabled={!editing}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <label>Gender</label>

            <select
              name="gender"
              value={formData.gender || ""}
              disabled={!editing}
              onChange={handleChange}
            >
              <option value="">Select Gender</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>

          </div>

          <div className="input-group">
            <label>Date of Birth</label>

            <input
              type="date"
              name="date_of_birth"
              value={formData.date_of_birth || ""}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="input-group">
            <label>Birth Time</label>

            <input
              type="time"
              name="birth_time"
              value={formData.birth_time || ""}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="input-group">
            <label>Birth Place</label>

            <input
              name="birth_place"
              value={formData.birth_place || ""}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="input-group">
            <label>Dominant Hand</label>

            <select
              name="dominant_hand"
              value={formData.dominant_hand || ""}
              disabled={!editing}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option>Right</option>
              <option>Left</option>
            </select>

          </div>

          <div className="input-group">
            <label>Life Focus</label>

            <select
              name="life_focus"
              value={formData.life_focus || ""}
              disabled={!editing}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option>Career</option>
              <option>Love</option>
              <option>Health</option>
              <option>Finance</option>
              <option>Family</option>
            </select>

          </div>

          <div className="input-group">
            <label>Reading Style</label>

            <select
              name="reading_style"
              value={formData.reading_style || ""}
              disabled={!editing}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option>Direct</option>
              <option>Gentle</option>
              <option>Analytical</option>
            </select>

          </div>

        </div>

        <div className="profile-actions">

          {!editing ? (

            <button
              className="save-btn"
              onClick={() => {
                console.log("Editing enabled");
                setEditing(true);
              }}
            >
              Edit Profile
            </button>

          ) : (

            <button
              className="save-btn"
              onClick={saveProfile}
            >
              Save Changes
            </button>

          )}

        </div>

      </div>

    </DashboardLayout>

  );

}

export default Profile;