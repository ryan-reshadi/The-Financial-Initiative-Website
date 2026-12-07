import Reveal from './Reveal';

export default function TeamMember({ member, reverse = false }) {
  return (
    <Reveal as="article" className={`member${reverse ? ' member--reverse' : ''}`}>
      <div className="member__media">
        <img src={member.photo} alt={member.name} width="640" height="640" loading="lazy" />
      </div>
      <div className="member__body">
        <h3 className="member__name">{member.name}</h3>
        <p className="member__role">{member.role}</p>
        <p className="member__bio">{member.bio}</p>
      </div>
    </Reveal>
  );
}
