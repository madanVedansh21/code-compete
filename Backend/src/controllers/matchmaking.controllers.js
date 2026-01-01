// contains controllers for matchmaking , like geting a question geting testcases and shit
import questionsArray from "../data/questions.json" assert { type: "json" }; // this assert is to tell the node modules that you are importing a json file

export const getQuestions = (req, res) => {
  try {
    // Generate random index (0 to questionsArray.length - 1)
    const randomIndex = Math.floor(Math.random() * questionsArray.length);
    const singleQues = questionsArray[randomIndex];

    return res.status(200).json({
      success: true,
      data: singleQues,
    });
  } catch (err) {
    console.error("Error in getQuestions:", err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
