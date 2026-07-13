const Follow = require("../models/follow");

const followUserIds = async (identityUserId) => {
  try {
    let following = await Follow.find({ user: identityUserId })
      .select({ followed: 1, _id: 0 })
      .exec();

    let followers = await Follow.find({ followed: identityUserId }).select({
      user: 1,
      _id: 0,
    });
    let followingClean = [];
    let followersClean = [];
    following.forEach((follow) => {
      followingClean.push(follow.followed);
    });
    followers.forEach((follow) => {
      followersClean.push(follow.user);
    });

    return {
      following: followingClean,
      followers: followersClean,
    };
  } catch (err) {
    console.log(err);
    return false;
  }
};

const followThisUser = async (identityUserId, profileUserId) => {
  try {
    let following = await Follow.find({
      user: identityUserId,
      followed: profileUserId,
    });

    let followers = await Follow.find({
      followed: identityUserId,
      user: profileUserId,
    });

    let followingClean = [];
    let followersClean = [];

    following.forEach((follow) => {
      // Forzamos a que sea String para que Postman lo muestre sin problemas
      followingClean.push(follow.followed.toString());
    });

    followers.forEach((follow) => {
      followersClean.push(follow.user.toString());
    });

    return {
      following: followingClean,
      followers: followersClean,
    };
  } catch (err) {
    console.log(err);
    return { following: [], followers: [] };
  }
};

module.exports = { followUserIds, followThisUser };
